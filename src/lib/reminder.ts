import type { SupabaseClient } from "@supabase/supabase-js";

/** The player's side of public.reminders; the other columns belong to the sender. */
export type Reminder = { enabled: boolean; at_hour: number };

const FIRST_HOUR = 7;
const LAST_HOUR = 21;

/** The hour to offer: the current whole hour in Amsterdam, kept within 07:00 to 21:00. */
export function offerHour(now: Date): number {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Amsterdam" }).format(now),
  );
  return Math.min(LAST_HOUR, Math.max(FIRST_HOUR, hour));
}

/** The hours to choose from, plus the stored one when it falls outside them. */
export function hourOptions(stored: number): number[] {
  const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, i) => FIRST_HOUR + i);
  return hours.includes(stored) ? hours : [...hours, stored].sort((a, b) => a - b);
}

export function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

/** Null when this player was never asked. Throws when it cannot be read. */
export async function loadReminder(supabase: SupabaseClient, userId: string): Promise<Reminder | null> {
  const { data, error } = await supabase
    .from("reminders")
    .select("enabled, at_hour")
    .eq("user_id", userId)
    .maybeSingle<Reminder>();
  if (error) throw error;
  return data;
}

export async function saveReminder(supabase: SupabaseClient, userId: string, { enabled, at_hour }: Reminder) {
  const { error } = await supabase.from("reminders").upsert({ user_id: userId, enabled, at_hour });
  if (error) throw error;
}

/** The token in the stop link of a reminder mail. */
export function isStopToken(value: string | null): value is string {
  return value !== null && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

const OFFERS_KEY = "reminder-offers:v1";
const MAX_OFFERS = 3;

/** Someone who passes the offer by three times on this device is not asked again. */
export function mayOffer(): boolean {
  try {
    return (Number(localStorage.getItem(OFFERS_KEY)) || 0) < MAX_OFFERS;
  } catch {
    return true;
  }
}

export function countOffer() {
  try {
    localStorage.setItem(OFFERS_KEY, String((Number(localStorage.getItem(OFFERS_KEY)) || 0) + 1));
  } catch {
    // Without storage it is offered again.
  }
}
