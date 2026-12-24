"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import posthog from "posthog-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Persona } from "@/content/types";
import { localDay } from "@/lib/game";
import { applyLessonResult, type Progress } from "@/lib/progress";
import { readDevice, writeDevice } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import { emptyDevice, fromRows, mergeAccount, toRows, type ProfileRow } from "@/lib/sync";

type Account = {
  status: "loading" | "guest" | "user";
  email: string | null;
  /** Last save to the account failed; progress is still on this device. */
  saveFailed: boolean;
  finishLesson: (levelId: string, result: { xp: number; accuracy: number }) => Progress;
  signUp: (email: string, password: string, persona: Persona) => Promise<"signed-in" | "confirm-email">;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Context = createContext<Account | null>(null);

export function useAccount(): Account {
  const value = useContext(Context);
  if (!value) throw new Error("useAccount needs <AccountProvider>");
  return value;
}

/** Keeps PostHog on the same person as the account. */
function identify(user: User | null) {
  const identified = posthog.get_property("$user_state") === "identified";
  // Only an identified session is reset, so a guest keeps their anonymous history.
  if (identified && posthog.get_distinct_id() !== user?.id) posthog.reset();
  if (user) posthog.identify(user.id, { email: user.email, persona: user.user_metadata.persona });
}

/** Reads the account, merges what is on this device into it, and writes the result back. */
async function sync(supabase: SupabaseClient, user: User) {
  const [profile, rows] = await Promise.all([
    supabase.from("profiles").select("persona, xp, streak, last_day").eq("id", user.id).single<ProfileRow>(),
    supabase.from("progress").select("level_id, completed_at, xp, best_accuracy").eq("user_id", user.id),
  ]);
  if (profile.error) throw profile.error;
  if (rows.error) throw rows.error;

  const next = mergeAccount(readDevice(), user.id, profile.data.persona, fromRows(profile.data, rows.data));
  writeDevice(next);

  const { progress } = next;
  const levelRows = toRows(user.id, progress);
  if (levelRows.length === 0) return;
  const saved = await supabase.from("progress").upsert(levelRows);
  if (saved.error) throw saved.error;
  const updated = await supabase
    .from("profiles")
    .update({ xp: progress.xp, streak: progress.streak, last_day: progress.lastDay })
    .eq("id", user.id);
  if (updated.error) throw updated.error;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [auth, setAuth] = useState<{ status: Account["status"]; email: string | null }>({
    status: supabase ? "loading" : "guest",
    email: null,
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const userRef = useRef<User | null>(null);
  // Saves run one after the other, so an older one can never overwrite a newer one.
  const queue = useRef<Promise<void>>(Promise.resolve());

  const save = useCallback(() => {
    queue.current = queue.current.then(async () => {
      const user = userRef.current;
      if (!supabase || !user) return;
      try {
        await sync(supabase, user);
        setSaveFailed(false);
      } catch (error) {
        console.warn("Saving progress failed", error);
        setSaveFailed(true);
      }
    });
    return queue.current;
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user ?? null;
      const changed = user?.id !== userRef.current?.id;
      userRef.current = user;
      identify(user);
      if (event === "SIGNED_OUT") writeDevice(emptyDevice);
      setAuth({ status: user ? "user" : "guest", email: user?.email ?? null });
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
    return {
      ...auth,
      saveFailed,
      finishLesson(levelId, result) {
        const device = readDevice();
        const now = new Date();
        const progress = applyLessonResult(
          device.progress,
          levelId,
          { ...result, finishedAt: now.toISOString() },
          localDay(now),
        );
        writeDevice({ ...device, progress });
        void save();
        return progress;
      },
      async signUp(email, password, persona) {
        const { data, error } = await client().auth.signUp({
          email,
          password,
          options: { data: { persona }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        writeDevice({ ...readDevice(), persona });
        return data.session ? "signed-in" : "confirm-email";
      },
      async signIn(email, password) {
        const { error } = await client().auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
      async signOut() {
        await queue.current;
        const { error } = await client().auth.signOut({ scope: "local" });
        if (error) throw error;
      },
    };
  }, [auth, saveFailed, supabase, save]);

  return <Context value={account}>{children}</Context>;
}
