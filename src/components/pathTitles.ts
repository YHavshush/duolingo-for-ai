import type { Level } from "@/content/types";

/** Shorter names for the path, where the full title would run over three lines. */
const short: Record<string, string> = {
  "0.8": "Wat onthoudt AI?",
  "0.10": "Kosten en veiligheid",
  "1.7": "Eerste versie",
};

export function pathTitle(level: Level): string {
  if (level.kind === "check" && level.title === "Sectie-check") return "Laat zien wat je kunt";
  // A non-breaking hyphen keeps "AI-assistenten" in one piece.
  return (short[level.id] ?? level.title).replace("AI-", "AI\u2011");
}
