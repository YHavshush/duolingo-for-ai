import type { Level } from "@/content/types";
import { curlyQuotes } from "@/lib/text";

export function pathTitle(level: Level): string {
  if (level.kind === "check" && level.title === "Sectie-check") return "Laat zien wat je kunt";
  // A non-breaking hyphen keeps "AI-assistenten" in one piece, a non-breaking space "sectie 1".
  return curlyQuotes(level.title).replace("AI-", "AI\u2011").replace(/sectie (?=\d)/, "sectie\u00a0");
}
