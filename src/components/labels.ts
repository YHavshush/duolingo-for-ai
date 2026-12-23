import type { Persona } from "@/content/types";
import type { Experience, Goal } from "@/lib/sync";

export const personaLabels: Record<Persona, string> = { kantoor: "Ik werk op kantoor", student: "Ik studeer" };

export const experienceLabels: Record<Experience, string> = {
  nieuw: "Nog nooit",
  soms: "Een paar keer",
  vaak: "Elke week of vaker",
};

export const goalLabel = (goal: Goal) => `${goal} minuten per dag`;
