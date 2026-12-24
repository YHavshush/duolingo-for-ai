import type { Level } from "@/content/types";

/** Shorter names for the path, where the full title would run over three lines. */
const short: Record<string, string> = {
  "0.8": "Wat onthoudt AI?",
  "0.10": "Kosten en veiligheid",
};

export function pathTitle(level: Level): string {
  if (level.kind === "check" && level.title === "Sectie-check") return "Laat zien wat je kunt";
  return short[level.id] ?? level.title;
}
