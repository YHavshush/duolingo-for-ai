import { emptyProgress, mergeProgress, type Progress } from "./progress";
import type { Persona } from "@/content/types";
import type { Focus } from "./focus";
import type { Found } from "./scene/found";
import type { Today } from "./moments";
import type { ReviewItem } from "./review";

export const EXPERIENCES = ["nieuw", "soms", "vaak"] as const;
export type Experience = (typeof EXPERIENCES)[number];
export const GOALS = [5, 10, 15] as const;
/** Daily goal in minutes. */
export type Goal = (typeof GOALS)[number];

/** Choices of the person playing. They leave the device with the progress on sign-out. */
export type Settings = {
  persona: Persona;
  experience: Experience | null;
  goal: Goal | null;
  /** May the prompt go to the AI service? Null until asked. */
  consent: boolean | null;
};

/** What this device remembers. `owner` is null for progress made as a guest. */
export type DeviceState = Settings & {
  owner: string | null;
  progress: Progress;
  onboarded: boolean;
  /** Work or study was picked while signing up here, so the start questions skip it. */
  personaAsked?: boolean;
  /** What the player most wants to learn. Kept on this device only: the database has no column for it. */
  focus: Focus | null;
  /** Today's practice time for the daily goal. It adds up with other devices in the account. */
  today: Today | null;
  /** The endings the account holds. Null while time and endings are counted on this device only. */
  inAccount: Found | null;
  /** Missed questions that come back on a later day. Kept on this device only. */
  review: ReviewItem[];
};

export const emptyDevice: DeviceState = {
  owner: null,
  persona: "kantoor",
  experience: null,
  goal: null,
  consent: null,
  onboarded: false,
  focus: null,
  today: null,
  inAccount: null,
  review: [],
  progress: emptyProgress,
};

/** A first visit: nothing played and the start questions not answered. */
export function isNewVisitor(device: DeviceState): boolean {
  return !device.onboarded && Object.keys(device.progress.completed).length === 0;
}

/**
 * The start questions for an account made without them: nobody has said a daily goal, here or in it.
 * Only the account itself can tell, so what this device cached is not enough to ask.
 */
export function startQuestions(device: DeviceState, read: "waiting" | "done" | "failed"): "ask" | "wait" | "no" {
  if (device.owner === null || device.goal !== null || read === "failed") return "no";
  return read === "done" ? "ask" : "wait";
}

/** Nothing here and the account not read yet: an empty path would look as if everything is lost. */
export function isUnread(device: DeviceState): boolean {
  return device.owner === null && Object.keys(device.progress.completed).length === 0;
}

export type ProfileRow = {
  persona: Persona;
  xp: number;
  streak: number;
  last_day: string | null;
  experience: Experience | null;
  daily_goal: Goal | null;
  ai_consent: boolean | null;
};
export type ProgressRow = {
  user_id: string;
  level_id: string;
  completed_at: string;
  xp: number;
  best_accuracy: number;
};

export function fromRows(profile: ProfileRow, rows: Omit<ProgressRow, "user_id">[]): Progress {
  return {
    xp: profile.xp,
    streak: profile.streak,
    lastDay: profile.last_day,
    completed: Object.fromEntries(
      rows.map((r) => [
        r.level_id,
        // The database prints timestamps its own way; normalise so they compare as text.
        { xp: r.xp, bestAccuracy: r.best_accuracy, completedAt: new Date(r.completed_at).toISOString() },
      ]),
    ),
  };
}

export function toRows(userId: string, p: Progress): ProgressRow[] {
  return Object.entries(p.completed).map(([levelId, r]) => ({
    user_id: userId,
    level_id: levelId,
    completed_at: r.completedAt,
    xp: r.xp,
    best_accuracy: r.bestAccuracy,
  }));
}

/** A "no" on either side wins, so consent is never assumed. */
function mergeConsent(a: boolean | null, b: boolean | null): boolean | null {
  if (a === false || b === false) return false;
  return a ?? b ?? null;
}

/**
 * The new device state after reading the account. Guest progress and the user's own
 * cached progress and choices are merged in; those cached for another account are dropped.
 */
export function mergeAccount(device: DeviceState, userId: string, profile: ProfileRow, saved: Progress): DeviceState {
  const mine = device.owner === null || device.owner === userId;
  const local = mine ? device : emptyDevice;
  return {
    owner: userId,
    onboarded: true,
    personaAsked: local.personaAsked,
    focus: local.focus,
    today: local.today,
    inAccount: local.inAccount,
    review: local.review,
    persona: profile.persona,
    experience: profile.experience ?? local.experience,
    goal: profile.daily_goal ?? local.goal,
    consent: mergeConsent(local.consent, profile.ai_consent),
    progress: mine ? mergeProgress(saved, device.progress) : saved,
  };
}

/**
 * Settings the account does not know yet, filled from this device. Changes go through
 * toProfile. A column the database does not have is absent from the row and stays out.
 */
export function missingSettings(row: ProfileRow, next: Settings): Partial<ProfileRow> {
  if (!("ai_consent" in row)) return {};
  return {
    experience: row.experience ?? next.experience,
    daily_goal: row.daily_goal ?? next.goal,
    ai_consent: row.ai_consent ?? next.consent,
  };
}

/** The profile columns for changed settings. */
export function toProfile(patch: Partial<Settings>): Partial<ProfileRow> {
  const out: Partial<ProfileRow> = {};
  if (patch.persona !== undefined) out.persona = patch.persona;
  if (patch.experience !== undefined) out.experience = patch.experience;
  if (patch.goal !== undefined) out.daily_goal = patch.goal;
  if (patch.consent !== undefined) out.ai_consent = patch.consent;
  return out;
}
