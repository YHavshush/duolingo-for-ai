import type { Persona } from "@/content/types";
import type { Focus } from "@/lib/focus";
import { dayOf, TOTALS } from "@/lib/plan";
import type { Goal } from "@/lib/sync";

export const personaLabels: Record<Persona, string> = { kantoor: "Ik werk op kantoor", student: "Ik studeer" };

/** The same choice in one word, for a row in the settings. */
export const personaShort: Record<Persona, string> = { kantoor: "Kantoor", student: "Studie" };

export const focusLabels: Record<Focus, string> = {
  mail: "Betere mails schrijven",
  samenvatten: "Teksten samenvatten",
  overzicht: "Overzicht in mijn week",
  snappen: "Snappen wat AI is",
};

/** The same number of days as the plan screen right after it. */
const allLevels = (goal: Goal) => `Alle levels in ${dayOf(TOTALS.levels, goal)} dagen`;
export const goalResults: Record<Goal, string> = { 5: allLevels(5), 10: allLevels(10), 15: allLevels(15) };

export const goalLabel = (goal: Goal) => `${goal} minuten per dag`;
