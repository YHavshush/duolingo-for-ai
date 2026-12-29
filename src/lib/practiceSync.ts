/**
 * Today's practice time and the found bonus endings with the account. The device keeps which part
 * of its time the account does not have yet (`seconds - stored`), so minutes of two devices add up
 * and nothing counts twice. Without the columns, or when this fails, everything stays on the device.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { localDay } from "./game";
import { practiceOn, type Today } from "./moments";
import { addFound, readFound, type Found } from "./scene/found";
import { ROUND_IDS } from "./scene/rounds";
import { readDevice, writeDevice } from "./store";

export type PracticeRow = {
  practice_day: string | null;
  practice_seconds: number | null;
  found_endings: Partial<Found> | null;
};

export const PRACTICE_COLUMNS = "practice_day, practice_seconds, found_endings";

const DAY_SECONDS = 86_400;
/** Another device writing in between is rare; after this many it waits for the next save. */
const TRIES = 3;

/**
 * This device's day with the account's time in it, and in `sending` what to write.
 * Null when the account or this device is on a later day, which stays as it is.
 */
export function addUp(today: Today | null, row: PracticeRow, day: string): Today | null {
  if ((row.practice_day ?? "") > day || (today?.day ?? "") > day) return null;
  const mine = practiceOn(today, day);
  const account = row.practice_day === day ? (row.practice_seconds ?? 0) : 0;
  let unsent = mine.seconds - (mine.stored ?? 0);
  // A write without an answer (a reload, a lost connection). If another device added since, we can't
  // tell whether it arrived: it counts as written, so time can go missing but never counts twice.
  const sent = mine.sending;
  if (sent && account >= sent.base + sent.amount) unsent -= sent.amount;
  unsent = Math.max(unsent, 0);
  // It may still be on its way: exactly the same again, so only one of the two can land.
  const repeated = sent?.base === account;
  const amount = repeated ? sent.amount : Math.max(0, Math.min(Math.floor(unsent), DAY_SECONDS - account));
  const sending = amount ? { base: account, amount, ...(repeated ? { repeated } : {}) } : undefined;
  return { ...mine, seconds: account + unsent, stored: account, sending };
}

/** The endings of both, per round. */
export function allFound(account: Partial<Found> | null, device: Found): Found {
  return Object.fromEntries(
    ROUND_IDS.map((id) => {
      const kept = account?.[id];
      return [id, [...new Set([...(Array.isArray(kept) ? kept : []), ...device[id]])]];
    }),
  ) as Found;
}

/**
 * Reads the account just before writing to it. The write only lands while the account still holds
 * what was read, so two devices never overwrite each other.
 */
export async function savePractice(
  supabase: SupabaseClient,
  userId: string,
  signedIn: () => boolean,
  signal: AbortSignal,
  day = localDay(),
) {
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const read = await supabase.from("profiles").select(PRACTICE_COLUMNS).eq("id", userId).abortSignal(signal).single<PracticeRow>();
    if (read.error || !signedIn()) return;
    const row = read.data;

    const found = allFound(row.found_endings, readFound());
    for (const round of ROUND_IDS) for (const id of found[round]) addFound(round, id);
    const moreFound = ROUND_IDS.some((id) => found[id].length > (row.found_endings?.[id]?.length ?? 0));

    const device = readDevice();
    const unanswered = practiceOn(device.today, day).sending;
    const next = addUp(device.today, row, day);
    // Before writing, so that a reload halfway knows what was sent.
    if (next) writeDevice({ ...device, today: next });
    const sending = next?.sending;
    const again = !!sending && sending.base === unanswered?.base;

    if (sending || moreFound) {
      const patch = {
        ...(sending ? { practice_day: day, practice_seconds: sending.base + sending.amount } : {}),
        ...(moreFound ? { found_endings: found } : {}),
      };
      let write = supabase.from("profiles").update(patch).eq("id", userId);
      for (const column of Object.keys(patch) as (keyof PracticeRow)[]) {
        const old = row[column];
        write = old === null ? write.is(column, null) : write.eq(column, typeof old === "object" ? JSON.stringify(old) : old);
      }
      const written = await write.select("id").abortSignal(signal);
      if (!signedIn()) return;
      // No answer: `sending` stays, and the next read tells whether it arrived.
      if (written.error && !written.status) return;
      const landed = !written.error && written.data.length > 0;
      // A repeat that does not land says nothing about the earlier one: the next read tells.
      if (sending && (landed || !again)) settle(day, sending, landed);
      if (written.error) return;
      // Changed since it was read: read again.
      if (!landed) continue;
    }
    writeDevice({ ...readDevice(), inAccount: found });
    return;
  }
}

/** After the answer: counted as stored, or certainly not written. */
function settle(day: string, sent: { base: number; amount: number }, landed: boolean) {
  const device = readDevice();
  // Past midnight: the new day's time stays as it is.
  if (device.today?.day !== day) return;
  const today = device.today;
  const same = today.sending?.base === sent.base && today.sending.amount === sent.amount;
  writeDevice({
    ...device,
    today: {
      ...today,
      // The larger one, so that settling twice (two tabs) counts once.
      stored: landed ? Math.max(today.stored ?? 0, sent.base + sent.amount) : today.stored,
      // Not written, but another tab sent it again: that one may have landed, so the next read tells.
      sending: same && (landed || !today.sending?.repeated) ? undefined : today.sending,
    },
  });
}
