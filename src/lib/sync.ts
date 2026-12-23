import { emptyProgress, mergeProgress, type Progress } from "./progress";
import type { Persona } from "@/content/types";

/** What this device remembers. `owner` is null for progress made as a guest. */
export type DeviceState = { owner: string | null; persona: Persona; progress: Progress };

export const emptyDevice: DeviceState = { owner: null, persona: "kantoor", progress: emptyProgress };

export type ProfileRow = { persona: Persona; xp: number; streak: number; last_day: string | null };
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

/**
 * The new device state after reading the account. Guest progress and the user's own
 * cached progress are merged in; progress cached for another account is dropped.
 */
export function mergeAccount(
  device: DeviceState,
  userId: string,
  persona: Persona,
  saved: Progress,
): DeviceState {
  const mine = device.owner === null || device.owner === userId;
  return { owner: userId, persona, progress: mine ? mergeProgress(saved, device.progress) : saved };
}
