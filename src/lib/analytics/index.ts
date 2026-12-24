import { localDay } from "@/lib/game";
import { readPrefs, writePrefs } from "@/lib/prefs";
import type { EventName, Events } from "./events";
import { currentVisitor, daysBetween, type StatsLink, type Visitor } from "./visitor";

const KEY = "stats:v1";
/** Public project key. Without it nothing is measured, stored or shown about measuring. */
export const analyticsReady = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);

// For this visit only when storage is blocked.
let memory: string | null = null;

/** The choice under Account; until one is made, a browser that asks not to be followed counts as a no. */
export function statsOn(choice: boolean | null): boolean {
  if (choice !== null) return choice;
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  return browser.globalPrivacyControl !== true && browser.doNotTrack !== "1";
}

/** Null when nothing may be measured. Browsers driven by a test script do not count as people. */
function visitor(): Visitor | null {
  if (!analyticsReady || navigator.webdriver || !statsOn(readPrefs().stats)) return null;
  let raw = memory;
  try {
    raw = localStorage.getItem(KEY) ?? memory;
  } catch {
    // Storage blocked: keep what is in memory.
  }
  const now = currentVisitor(raw, () => crypto.randomUUID());
  keep(now);
  return now;
}

function keep(v: Visitor) {
  memory = JSON.stringify(v);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Then it lasts for this visit only.
  }
}

/** Removes this device's number, after turning measuring off or deleting the account. */
export function forgetVisitor() {
  memory = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: nothing was stored.
  }
}

/** The switch: off also removes this device's number. */
export function chooseStats(on: boolean) {
  writePrefs({ stats: on });
  if (!on) forgetVisitor();
}

/** For an account that says yes: this device's number becomes the account's. Null when nothing may be measured. */
export function newLink(): StatsLink | null {
  let link: StatsLink | null = null;
  quietly(() => {
    const who = visitor();
    if (who) link = { id: who.id, since: who.since, agreed: localDay() };
  });
  return link;
}

/** Uses the account's number while signed in with a link; without one, a device never keeps that number. */
export function followAccount(link: StatsLink | null) {
  quietly(() => {
    const who = visitor();
    if (!who) return;
    if (link && (who.id !== link.id || !who.linked)) {
      // A day already counted under another number still has to count for this account.
      keep({ id: link.id, since: link.since, last: who.id === link.id ? who.last : null, linked: true });
    }
    if (!link && who.linked) forgetVisitor();
  });
}

/** Sends one event through our own server (/api/stats). Never throws and never holds up the app. */
export function track<E extends EventName>(event: E, props: Events[E]) {
  quietly(() => {
    const who = visitor();
    if (who) send(who, event, props);
  });
}

/** Counts today once, to see whether people come back. */
export function trackDay(signedIn: boolean) {
  quietly(() => {
    const who = visitor();
    const today = localDay();
    if (!who || who.last === today) return;
    keep({ ...who, last: today });
    send(who, "day_active", { day: daysBetween(who.since, today), signed_in: signedIn });
  });
}

/** Old browsers and plain http have no randomUUID: then nothing is measured and the app goes on. */
function quietly(measure: () => void) {
  try {
    measure();
  } catch (error) {
    console.warn("Stats failed", error);
  }
}

function send<E extends EventName>({ id, linked = false }: Visitor, event: E, props: Events[E]) {
  void fetch("/api/stats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, linked, event, props }),
    // Still arrives when the page closes right after.
    keepalive: true,
  }).catch(() => {});
}
