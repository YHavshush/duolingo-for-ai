/** The cards a learner collects: one per finished level, derived from the progress. */
import type { Level, PartName } from "@/content/types";

const COLOURS = ["context", "vorm", "lezer", "doel", "toon"] as const;
export type KeepColour = PartName | (typeof COLOURS)[number];

/** A building block has its own colour; the other cards take turns. */
export function keepColour(level: Level): KeepColour {
  return level.remember?.part ?? COLOURS[(Number(level.id.split(".")[1]) - 1) % COLOURS.length];
}

/** "Kaart 3 van 10": its place in the section. */
export function keepNumber(level: Level, levels: Level[]): { number: number; total: number } {
  const cards = levels.filter((l) => l.section === level.section && l.remember);
  return { number: cards.findIndex((l) => l.id === level.id) + 1, total: cards.length };
}
