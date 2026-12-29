import { localDay } from "@/lib/game";

/** The random number that stands for this device, and the days it was first and last used. */
export type Visitor = {
  id: string;
  since: string;
  last: string | null;
  /** The number belongs to the signed-in account: the same on every device, after a clear yes. */
  linked?: boolean;
};

/** What the account keeps after that yes: its number, the first day of use and the day of the yes. */
export type StatsLink = { id: string; since: string; agreed: string };

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** The link in the account's metadata, or null when there is none or it is not usable. */
export function readLink(stored: unknown): StatsLink | null {
  const { id, since, agreed } = (stored ?? {}) as Partial<Record<keyof StatsLink, unknown>>;
  if (typeof id !== "string" || !UUID.test(id)) return null;
  if (typeof since !== "string" || !DAY.test(since) || typeof agreed !== "string") return null;
  return { id, since, agreed };
}

/** After this many days a device gets a new number, so nobody is followed for longer without a yes. */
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
      if (old.linked || (age >= 0 && age < KEEP_DAYS)) return old;
    }
  } catch {
    // Unreadable: start again.
  }
  return { id: newId(), since: today, last: null };
}
