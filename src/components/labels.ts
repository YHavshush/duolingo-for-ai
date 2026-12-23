import type { Persona } from "@/content/types";
import type { Skill } from "@/lib/skills";
import type { Goal } from "@/lib/sync";

export const personaLabels: Record<Persona, string> = { kantoor: "Ik werk op kantoor", student: "Ik studeer" };

export const focusLabels: Record<Skill, string> = {
  vragen: "Goede vragen stellen",
  bijsturen: "Een antwoord bijsturen",
  checken: "Checken of het klopt",
  kiezen: "De juiste AI kiezen",
};

export const goalLabel = (goal: Goal) => `${goal} minuten per dag`;
