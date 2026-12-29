import { kindOf, placeOf, screenOf } from "./crash";
import { track } from "./index";

/** A broken screen can fail over and over: a few reports per visit say enough. */
const MAX = 5;
const seen = new Set<string>();

/**
 * Reports that something broke: the kind of error, the place in our code and the screen.
 * Never the message, the address or what was typed. Follows the "Gebruik meten" switch.
 */
export function reportCrash(error: unknown, where: "screen" | "app" | "script" | "promise") {
  const at = placeOf(error);
  // Without our code on the stack it is usually a browser extension.
  if (!at && (where === "script" || where === "promise")) return;
  const kind = kindOf(error);
  const key = `${kind} ${at}`;
  if (seen.has(key) || seen.size >= MAX) return;
  seen.add(key);
  track("app_crashed", { where, kind, at, ...screenOf(window.location.pathname) });
}
