"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Persona } from "@/content/types";
import { localDay } from "@/lib/game";
import { applyLessonResult, applyReviewResult, type Progress } from "@/lib/progress";
import { addMissed, finishReview } from "@/lib/review";
import { clearRuns, readDevice, writeDevice } from "@/lib/store";
import { forgetVisitor, newLink } from "@/lib/analytics";
import { readLink, type StatsLink } from "@/lib/analytics/visitor";
import { forgetAssistant } from "@/lib/assistant";
import { forgetFound } from "@/lib/scene/found";
import { dropParked, park, unpark } from "@/lib/parked";
import { savePractice } from "@/lib/practiceSync";
import { openResetLink, type Checked } from "@/lib/resetLink";
import { createClient, createSideClient } from "@/lib/supabase/client";
import { deleteAccount } from "@/lib/account";
import { emptyDevice, fromRows, mergeAccount, missingSettings, toProfile, toRows, type ProfileRow, type Settings } from "@/lib/sync";

type Account = {
  status: "loading" | "guest" | "user";
  email: string | null;
  name: string | null;
  /** The number we measure this account with; null without a clear yes. */
  statsLink: StatsLink | null;
  /** Last save to the account failed; progress is still on this device. */
  saveFailed: boolean;
  /** The account has been read and saved since this person signed in here. */
  synced: boolean;
  /** The account was just deleted here: the start screen says so. */
  deleted: boolean;
  /** `missed`: the questions that were wrong on the first try. They come back on a later day. */
  finishLesson: (levelId: string, result: { xp: number; accuracy: number; missed: string[] }) => Progress;
  finishReview: (result: { xp: number; asked: string[]; missed: string[] }) => Progress;
  updateSettings: (patch: Partial<Settings>) => void;
  /** After a new bonus ending: it goes to the account too. */
  saveEnding: () => void;
  signUp: (email: string, password: string, persona: Persona, name: string) => Promise<"signed-in" | "confirm-email">;
  signIn: (email: string, password: string) => Promise<void>;
  /** Empties this device. Unless `anyway`, throws UnsavedError when the account does not have everything yet. */
  signOut: (anyway?: boolean) => Promise<void>;
  /** Mails a link to /wachtwoord. Succeeds too when there is no account with this address. */
  requestPasswordReset: (email: string) => Promise<void>;
  /**
   * Checks the token of the mailed link and signs its account in. The token works once. Someone
   * else signed in here is signed out first: unless `anyway`, throws UnsavedError when their
   * account does not have everything yet.
   */
  openResetLink: (tokenHash: string, anyway?: boolean) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  /** Yes or no to one number for this account on all devices. A no removes it, so nothing measured leads back here. */
  linkStats: (on: boolean) => Promise<void>;
  /** Removes the account and everything in it, and empties this device. */
  deleteAccount: () => Promise<void>;
};

const SAVE_WAIT_MS = 10_000;

/** The last progress is only on this device. */
export class UnsavedError extends Error {}

/** While this shows, the button signs out anyway. */
export const UNSAVED = "Je laatste voortgang is nog niet opgeslagen. Log je nu toch uit, dan ben je die kwijt.";

const Context = createContext<Account | null>(null);

export function useAccount(): Account {
  const value = useContext(Context);
  if (!value) throw new Error("useAccount needs <AccountProvider>");
  return value;
}

/**
 * Leaves nothing of this person to be seen by the next one on this device. Practice time and found
 * endings that the account does not hold wait for the same account (lib/parked.ts).
 */
function clearDevice(userId: string | undefined) {
  const owner = readDevice().owner ?? userId;
  if (owner) park(owner);
  writeDevice(emptyDevice);
  forgetAssistant();
  forgetFound();
  clearRuns();
}

/** Reads the account, merges what is on this device into it, and writes the result back. */
async function sync(supabase: SupabaseClient, user: User, signedIn: () => boolean) {
  // On a connection that hangs this counts as failed, so the app never waits for ever.
  const late = AbortSignal.timeout(SAVE_WAIT_MS);
  const [profile, rows] = await Promise.all([
    // Every column, so saving progress still works while a newer column is not migrated yet.
    supabase.from("profiles").select("*").eq("id", user.id).abortSignal(late).single<ProfileRow>(),
    supabase.from("progress").select("level_id, completed_at, xp, best_accuracy").eq("user_id", user.id).abortSignal(late),
  ]);
  if (profile.error) throw profile.error;
  if (rows.error) throw rows.error;

  // Signed out meanwhile: this device is empty and stays so.
  if (!signedIn()) return;
  const { owner } = readDevice();
  if (owner && owner !== user.id) forgetFound();
  const next = mergeAccount(readDevice(), user.id, profile.data, fromRows(profile.data, rows.data));
  writeDevice(next);
  unpark(user.id);

  const { progress } = next;
  const levelRows = toRows(user.id, progress);
  if (levelRows.length > 0) {
    const saved = await supabase.from("progress").upsert(levelRows).abortSignal(late);
    if (saved.error) throw saved.error;
  }
  const updated = await supabase
    .from("profiles")
    .update({
      xp: progress.xp,
      streak: progress.streak,
      last_day: progress.lastDay,
      ...missingSettings(profile.data, next),
    })
    .eq("id", user.id)
    .abortSignal(late);
  if (updated.error) throw updated.error;

  // Last, and it never fails the save. A database without these columns keeps them on the device.
  if ("practice_seconds" in profile.data) await savePractice(supabase, user.id, signedIn, late);
  else writeDevice({ ...readDevice(), inAccount: null });
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [auth, setAuth] = useState<Pick<Account, "status" | "email" | "name" | "statsLink">>({
    status: supabase ? "loading" : "guest",
    email: null,
    name: null,
    statsLink: null,
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const [synced, setSynced] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const userRef = useRef<User | null>(null);
  const checkedLink = useRef<Checked | null>(null);
  // Saves run one after the other, so an older one can never overwrite a newer one.
  const queue = useRef<Promise<void>>(Promise.resolve());

  /** True when the account has everything. */
  const save = useCallback(() => {
    const saved = queue.current.then(async () => {
      const user = userRef.current;
      if (!supabase || !user) return true;
      try {
        await sync(supabase, user, () => userRef.current?.id === user.id);
        setSaveFailed(false);
        if (userRef.current?.id === user.id) setSynced(true);
        return true;
      } catch (error) {
        console.warn("Saving progress failed", error);
        // Signed out meanwhile: the next person has nothing to do with it.
        if (userRef.current?.id === user.id) setSaveFailed(true);
        return false;
      }
    });
    queue.current = saved.then(() => {});
    return saved;
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user ?? null;
      const before = userRef.current?.id;
      const changed = user?.id !== before;
      userRef.current = user;
      if (user) setDeleted(false);
      if (changed) setSynced(false);
      if (event === "SIGNED_OUT") {
        clearDevice(before);
        setSaveFailed(false);
        // The next person on this device gets a number of their own.
        forgetVisitor();
      }
      const name: unknown = user?.user_metadata?.name;
      setAuth({
        status: user ? "user" : "guest",
        email: user?.email ?? null,
        name: typeof name === "string" && name ? name : null,
        statsLink: readLink(user?.user_metadata?.stats),
      });
      // Supabase calls must not run inside this callback, hence the timeout.
      if (user && changed) setTimeout(save, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [supabase, save]);

  const account = useMemo<Account>(() => {
    const client = () => {
      if (!supabase) throw new Error("Accounts zijn hier nog niet ingesteld.");
      return supabase;
    };
    async function signOut(anyway = false) {
      // On a connection that hangs, do not wait for ever.
      const late = new Promise<false>((resolve) => setTimeout(() => resolve(false), SAVE_WAIT_MS));
      if (!(await Promise.race([save(), late])) && !anyway) throw new UnsavedError();
      const { error } = await client().auth.signOut({ scope: "local" });
      // Without internet this device is signed out all the same.
      if (error && (await client().auth.getSession()).data.session) throw error;
    }
    return {
      ...auth,
      saveFailed,
      synced,
      deleted,
      finishLesson(levelId, { missed, ...result }) {
        const device = readDevice();
        const now = new Date();
        const progress = applyLessonResult(
          device.progress,
          levelId,
          { ...result, finishedAt: now.toISOString() },
          localDay(now),
        );
        writeDevice({ ...device, progress, review: addMissed(device.review, missed, localDay(now)) });
        void save();
        return progress;
      },
      finishReview({ xp, asked, missed }) {
        const device = readDevice();
        const today = localDay();
        const progress = applyReviewResult(device.progress, xp, today);
        writeDevice({ ...device, progress, review: finishReview(device.review, asked, missed, today) });
        void save();
        return progress;
      },
      saveEnding() {
        void save();
      },
      updateSettings(patch) {
        writeDevice({ ...readDevice(), ...patch });
        queue.current = queue.current.then(async () => {
          const user = userRef.current;
          if (!supabase || !user) return;
          const { error } = await supabase.from("profiles").update(toProfile(patch)).eq("id", user.id).abortSignal(AbortSignal.timeout(SAVE_WAIT_MS));
          if (userRef.current?.id !== user.id) return;
          if (error) setSaveFailed(true);
          // Reads and saves the rest too: an earlier failure may have left things behind.
          else void save();
          // A sync that was already running may have read the old value.
          writeDevice({ ...readDevice(), ...patch });
        });
      },
      async signUp(email, password, persona, name) {
        const { data, error } = await client().auth.signUp({
          email,
          password,
          options: { data: { persona, name }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        writeDevice({ ...readDevice(), persona });
        return data.session ? "signed-in" : "confirm-email";
      },
      async signIn(email, password) {
        const { error } = await client().auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
      signOut,
      async requestPasswordReset(email) {
        const { error } = await client().auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/wachtwoord`,
        });
        if (error) throw error;
      },
      async openResetLink(tokenHash, anyway = false) {
        // Only on a tap: a mail scanner that opens the link must not use it up.
        await openResetLink({ supabase: client(), aside: createSideClient, signOut }, checkedLink, tokenHash, anyway);
        // The token works once, so it leaves the address: a reload finds the account signed in.
        window.history.replaceState(null, "", window.location.pathname);
      },
      async updatePassword(password) {
        const { error } = await client().auth.updateUser({ password });
        if (error) throw error;
      },
      async linkStats(on) {
        const { error } = await client().auth.updateUser({ data: { stats: on ? newLink() : null } });
        if (error) throw error;
      },
      async deleteAccount() {
        await queue.current;
        const id = userRef.current?.id;
        await deleteAccount(client());
        clearDevice(id);
        // After clearing, which keeps things for a sign-out.
        if (id) dropParked(id);
        setDeleted(true);
      },
    };
  }, [auth, saveFailed, synced, deleted, supabase, save]);

  return <Context value={account}>{children}</Context>;
}
