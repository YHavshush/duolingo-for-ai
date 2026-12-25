/**
 * What only this device knows about an account: today's practice time and the found bonus endings.
 * Signing out empties the device, so these wait here under the account's id until that same
 * account signs in again. Nobody else ever reads them.
 */
import { localDay } from "./game";
import { practiceOn, type Today } from "./moments";
import { addFound, readFound, type Found } from "./scene/found";
import { ROUND_IDS } from "./scene/rounds";
import { readDevice, writeDevice } from "./store";

type Parked = { today: Today; found: Found };

const keyOf = (userId: string) => `parked:v1:${userId}`;

function read(userId: string): Partial<Parked> {
  try {
    return (JSON.parse(localStorage.getItem(keyOf(userId)) ?? "null") as Parked | null) ?? {};
  } catch {
    return {}; // Storage blocked or corrupt: nothing was kept.
  }
}

/**
 * Call before the device is emptied. Adds to what was kept already, so a second call loses nothing.
 * Kept time that is still there was never put back (the account could not be read), so the
 * device's time was practised on top of it and the two are added up.
 */
export function park(userId: string, day = localDay()) {
  const kept = read(userId);
  const before = practiceOn(kept.today, day);
  const now = practiceOn(readDevice().today, day);
  const today = { day, seconds: before.seconds + now.seconds, goalShown: before.goalShown || now.goalShown };
  const found = readFound();
  const both = Object.fromEntries(ROUND_IDS.map((id) => [id, [...new Set([...(kept.found?.[id] ?? []), ...found[id]])]]));
  if (today.seconds === 0 && ROUND_IDS.every((id) => both[id].length === 0)) return;
  try {
    localStorage.setItem(keyOf(userId), JSON.stringify({ today, found: both }));
  } catch {
    // Blocked or full: they are lost, as before.
  }
}

/** Only for the account that just signed in. Yesterday's practice time stays behind. */
export function unpark(userId: string, day = localDay()) {
  const kept = read(userId);
  if (kept.today?.day === day) {
    const device = readDevice();
    // Practice since signing out was done on top of what is kept.
    const since = practiceOn(device.today, day);
    writeDevice({
      ...device,
      today: { day, seconds: since.seconds + kept.today.seconds, goalShown: since.goalShown || kept.today.goalShown },
    });
  }
  for (const round of ROUND_IDS) for (const id of kept.found?.[round] ?? []) addFound(round, id);
  dropParked(userId);
}

export function dropParked(userId: string) {
  try {
    localStorage.removeItem(keyOf(userId));
  } catch {
    // Storage blocked: nothing was stored.
  }
}
