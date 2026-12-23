import { PARTS, RUBRICS } from "./rubric";
import type { CoachFeedback, CoachInput, PromptCoach } from "./types";

const EMAIL = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i;
const LONG_NUMBER = /\b(?:\+31|0)[\s-]?\d(?:[\s-]?\d){8}\b|\b\d{9}\b|\bNL\d{2}[A-Z]{4}\d{10}\b/i;

function warnings(prompt: string): string[] {
  const out: string[] = [];
  const blanks = prompt.match(/\[[^\]]+\]/g);
  if (blanks) out.push(`Vul eerst de stukken tussen haakjes in, zoals ${blanks[0]}.`);
  if (EMAIL.test(prompt) || LONG_NUMBER.test(prompt)) {
    out.push("Hier lijkt een e-mailadres of nummer te staan. Is dat nodig, en mag het in jouw account?");
  }
  return out;
}

export function reviewLocally({ levelId, prompt }: CoachInput): CoachFeedback {
  const rubric = RUBRICS[levelId];
  if (!rubric) throw new Error(`No rubric for level "${levelId}"`);
  const text = prompt.trim();
  const parts = rubric.map((id) => {
    const { label, tip, test, find } = PARTS[id];
    if (!test(text)) return { id, label, found: false, tip };
    const quote = find?.(text)?.trim();
    return { id, label, found: true, ...(quote ? { quote } : {}) };
  });
  const missing = parts.filter((p) => !p.found);
  const summary =
    missing.length === 0
      ? "Mooi, alles uit dit level zit erin."
      : missing.length === parts.length
        ? "Dit is nog een begin. Voeg de onderdelen hieronder toe."
        : `Goed op weg. Nog toevoegen: ${missing.map((p) => p.label.toLowerCase()).join(", ")}.`;
  return { summary, parts, warnings: warnings(text) };
}

/** Rule-based coach: no network, no model, no key. */
export const localCoach: PromptCoach = {
  review: async (input) => reviewLocally(input),
};
