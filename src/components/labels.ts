import type { Persona } from "@/content/types";
import type { Focus } from "@/lib/focus";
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

/** The 22 levels together take about two hours (docs/learning-check.md). */
export const goalResults: Record<Goal, string> = {
  5: "Alle levels in ongeveer een maand",
  10: "Alle levels in ongeveer twee weken",
  15: "Alle levels in ruim een week",
};

export const goalLabel = (goal: Goal) => `${goal} minuten per dag`;
