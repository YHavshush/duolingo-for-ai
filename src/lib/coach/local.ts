import { TASKS } from "@/content/tasks";
import { curlyQuotes } from "@/lib/text";
import { locate, trimQuote } from "./quote";
import { PARTS, RUBRICS } from "./rubric";
import type { CoachFeedback, CoachInput, PromptCoach } from "./types";

const EMAIL = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i;
const LONG_NUMBER = /\b(?:\+31|0)[\s-]?\d(?:[\s-]?\d){8}\b|\b\d{9}\b|\bNL\d{2}[A-Z]{4}\d{10}\b/i;

/** A place for material that is pasted in, the way the lessons write it: nothing to fill in first. */
const MATERIAL = /^\[(?:plak|(?:de |het )?(?:mail|tekst|bericht|notulen|verslag|gegevens|notities|aantekeningen))[^\]]*\]$/i;

const MIN_QUOTE_WORDS = 3;
const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/**
 * The whole clause (or else sentence) around a match, for a model that quotes one loose word.
 * Undefined when there is none.
 */
export function quoteAround(text: string, match: string, label: string): string | undefined {
  const at = locate(text, match)?.index;
  if (at === undefined) return undefined;
  for (const breaks of [/[.?!;\n]|[,:](?=\s)/g, /[.?!\n]/g]) {
    let start = 0;
    let end = text.length;
    for (const found of text.matchAll(breaks)) {
      if (found.index < at) start = found.index + 1;
      else if (found.index >= at + match.length - 1) {
        end = found.index;
        break;
      }
    }
    const quote = text.slice(start, end).trim();
    if (wordCount(quote) >= MIN_QUOTE_WORDS && quote.toLowerCase() !== label.toLowerCase()) return quote;
  }
  return undefined;
}

/** The blanks the learner still has to fill in. */
export const unfilledBlanks = (prompt: string) =>
  (prompt.match(/\[[^\]]+\]/g) ?? []).filter((b) => !MATERIAL.test(b));

function warnings(prompt: string): string[] {
  const out: string[] = [];
  const blanks = unfilledBlanks(prompt);
  if (blanks.length) out.push(`Vul eerst de stukken tussen haakjes in, zoals ${blanks[0]}.`);
  if (EMAIL.test(prompt) || LONG_NUMBER.test(prompt)) {
    out.push("Hier lijkt een e-mailadres of nummer te staan. Is dat nodig, en mag het in jouw account?");
  }
  return out;
}

/** "2" to "10", as people also write them. */
const NUMBERS = ["twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen", "tien"];

/**
 * What a task counts ("3 zinnen"), and whether the prompt asks for it: "yes", "no" when the number
 * is nowhere in it, "unsure" when the number is there for something else. Null when the task asks the
 * assistant for no number: one before "vraag" or "laat" ("Noem 3 taken") is what the learner lists.
 */
export function askedCount(task: string, prompt: string): { what: string; asked: "yes" | "no" | "unsure" } | null {
  const from = task.search(/(?<!\p{L})(?:vraag|laat)(?!\p{L})/iu);
  if (from < 0) return null;
  const found = new RegExp(`(?<![\\p{L}\\p{N}])(\\d+|${NUMBERS.join("|")}) (?:(?:korte|belangrijkste) )?(\\p{L}+)`, "iu").exec(task.slice(from));
  if (!found) return null;
  const [, count, noun] = found;
  const index = NUMBERS.indexOf(count.toLowerCase());
  const value = index < 0 ? Number(count) : index + 2;
  const number = `(?<![\\p{L}\\p{N}])(?:${[value, NUMBERS[value - 2]].filter(Boolean).join("|")})(?![\\p{L}\\p{N}])`;
  const asked = new RegExp(`${number}[ -]?(?:\\p{L}+ )?${noun}`, "iu").test(prompt)
    ? "yes"
    : new RegExp(number, "iu").test(prompt)
      ? "unsure"
      : "no";
  return { what: `${count} ${noun}`, asked };
}

/** Said by both coaches when no part is missing. */
export const ALL_THERE = "Alles zit erin";

export const listed = (names: string[]) => names.join(", ").replace(/, ([^,]*)$/, " en $1");

export function reviewLocally({ levelId, persona, prompt }: CoachInput): CoachFeedback {
  const rubric = RUBRICS[levelId];
  if (!rubric) throw new Error(`No rubric for level "${levelId}"`);
  const text = prompt.trim();
  const used = new Set<string>();
  const parts = rubric.map((id) => {
    const { label, tip, test, find } = PARTS[id];
    if (!test(text)) return { id, label, found: false, tip: curlyQuotes(tip) };
    // The same words are shown for one part only, and never just the label ("doel"). A lone word comes last.
    const quotes = (find?.(text) ?? []).map(trimQuote).filter((q) => q && !used.has(q) && q.toLowerCase() !== label.toLowerCase());
    const quote = quotes.find((q) => /\s/.test(q)) ?? quotes[0];
    if (quote) used.add(quote);
    return { id, label, found: true, ...(quote ? { quote } : {}) };
  });
  const missing = parts.filter((p) => !p.found);
  const count = askedCount(TASKS[levelId]?.[persona] ?? "", text);
  const all =
    count?.asked === "no"
      ? `Vraag ook nog om ${count.what}.`
      : `${ALL_THERE}${count?.asked === "yes" ? `, ook je ${count.what}` : ""}.`;
  const summary =
    missing.length === 0
      ? `${all} Kijk zelf: past het bij de opdracht?`
      : missing.length === parts.length
        ? "Dit is nog een begin. Voeg de onderdelen hieronder toe."
        : // Short: it stands in large letters on a phone. A missing number is one more thing in the list.
          `Dit zie ik nog niet: ${listed([...missing.map((p) => `“${p.label}”`), ...(count?.asked === "no" ? [count.what] : [])])}. Kijk of het bij de opdracht past.`;
  return { summary, parts, warnings: warnings(text), simple: true };
}

/** Rule-based coach: no network, no model, no key. */
export const localCoach: PromptCoach = {
  review: async (input) => reviewLocally(input),
};
