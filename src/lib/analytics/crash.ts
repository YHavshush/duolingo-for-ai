/** Kinds of error we tell apart. The message never goes along: it can quote what somebody typed. */
export const CRASH_KINDS = [
  "TypeError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "SecurityError",
  "QuotaExceededError",
  "NotFoundError",
  "InvalidStateError",
  // A part of the app that did not load, often just after a new version went live.
  "ChunkLoadError",
  "network",
  "Error",
  "other",
] as const;
export type CrashKind = (typeof CRASH_KINDS)[number];

/** The first part of the address, never the whole: a link can carry a code. */
export const SCREENS = ["start", "les", "herhaling", "bonus", "account", "aanmelden", "inloggen", "wachtwoord", "herinnering", "privacy", "other"] as const;
export type Screen = (typeof SCREENS)[number];

/** Exactly a place in our own built code, such as "0cz1d0mv5g_q7.js:1:2345". */
export const CODE_PLACE = /^[\w~.[\]-]{1,80}\.js:\d{1,7}:\d{1,7}$/;

export function kindOf(error: unknown): CrashKind {
  if (typeof error !== "object" || error === null) return "other";
  const { name, message } = error as { name?: unknown; message?: unknown };
  // What Chrome, Safari and Firefox say when there is no connection.
  if (name === "TypeError" && /^(Failed to fetch|Load failed|NetworkError|fetch failed)/.test(String(message))) return "network";
  return CRASH_KINDS.find((kind) => kind === name) ?? "other";
}

/** The first place in our own code on the stack; undefined when none of our code is on it. */
export function placeOf(error: unknown): string | undefined {
  const { stack, message } = (error ?? {}) as { stack?: unknown; message?: unknown };
  if (typeof stack !== "string") return undefined;
  // Most browsers put the message on top of the stack, and it can quote what somebody typed.
  const lines = (typeof message === "string" && message ? stack.replace(message, "") : stack).split("\n");
  for (const line of lines) {
    // Chrome and the server: "at name (address)". Safari and Firefox: "name@address".
    if (!/^\s*at |^\S*@\S+$/.test(line)) continue;
    // Vercel can add its deployment to the address: x.js?dpl=abc:1:2.
    const [, file, spot] = /\/chunks\/(?:[\w-]+\/)*([^/\s()?]+\.js)(?:\?[^\s():]*)?(:\d+:\d+)/.exec(line) ?? [];
    if (file && CODE_PLACE.test(file + spot)) return file + spot;
  }
  return undefined;
}

export function screenOf(pathname: string): { screen: Screen; level?: string } {
  const [first, second] = pathname.split("/").filter(Boolean);
  if (!first) return { screen: "start" };
  const screen = SCREENS.find((s) => s === first) ?? "other";
  return screen === "les" && /^\d{1,2}\.(\d{1,2}|check)$/.test(second ?? "") ? { screen, level: second } : { screen };
}
