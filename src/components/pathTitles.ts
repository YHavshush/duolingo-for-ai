import type { Level } from "@/content/types";

export function pathTitle(level: Level): string {
  if (level.kind === "check" && level.title === "Sectie-check") return "Laat zien wat je kunt";
  // A non-breaking hyphen keeps "AI-assistenten" in one piece, a non-breaking space "sectie 1".
  return level.title.replace("AI-", "AI\u2011").replace(/sectie (?=\d)/, "sectie\u00a0");
}
