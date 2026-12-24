import { localDay } from "@/lib/game";

/** The random number that stands for this device, and the days it was first and last used. */
export type Visitor = { id: string; since: string; last: string | null };

/** After this many days the device gets a new number, so nobody is followed for longer. */
export const KEEP_DAYS = 90;

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);
}

/** The stored visitor, or a new one when there is none, it is unreadable or it is too old. */
export function currentVisitor(raw: string | null, newId: () => string, today = localDay()): Visitor {
  try {
    const old = JSON.parse(raw ?? "null") as Visitor | null;
    if (old?.id && old.since) {
      const age = daysBetween(old.since, today);
      if (age >= 0 && age < KEEP_DAYS) return old;
    }
  } catch {
    // Unreadable: start again.
  }
  return { id: newId(), since: today, last: null };
}
