import { locate } from "./quote";
import { PARTS, RUBRICS } from "./rubric";
import type { CoachFeedback, CoachInput, PromptCoach } from "./types";

const EMAIL = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i;
const LONG_NUMBER = /\b(?:\+31|0)[\s-]?\d(?:[\s-]?\d){8}\b|\b\d{9}\b|\bNL\d{2}[A-Z]{4}\d{10}\b/i;

const MIN_QUOTE_WORDS = 3;
const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/**
 * The whole clause (or else sentence) around a match, so a quote reads as the learner's
 * words and never as a loose fragment or the bare label. Undefined when there is none.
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

/** The word group that ends with a match: "voor mijn team", "in 3 punten". */
function groupBefore(text: string, match: string): string | undefined {
  const at = locate(text, match);
  const lead = at && /(?<![\p{L}\p{N}])(?:voor|aan|naar|in|als|met) (?:[\p{L}\p{N}]+ ){0,2}$/iu.exec(text.slice(0, at.index));
  const group = lead && lead[0] + at[0];
  return group && wordCount(group) >= MIN_QUOTE_WORDS ? group : undefined;
}

function warnings(prompt: string): string[] {
  const out: string[] = [];
  const blanks = prompt.match(/\[[^\]]+\]/g);
  if (blanks) out.push(`Vul eerst de stukken tussen haakjes in, zoals ${blanks[0]}.`);
  if (EMAIL.test(prompt) || LONG_NUMBER.test(prompt)) {
    out.push("Hier lijkt een e-mailadres of nummer te staan. Is dat nodig, en mag het in jouw account?");
  }
  return out;
}

const listed = (names: string[]) => names.join(", ").replace(/, ([^,]*)$/, " en $1");

export function reviewLocally({ levelId, prompt }: CoachInput): CoachFeedback {
  const rubric = RUBRICS[levelId];
  if (!rubric) throw new Error(`No rubric for level "${levelId}"`);
  const text = prompt.trim();
  const used = new Set<string>();
  const parts = rubric.map((id) => {
    const { label, tip, test, find } = PARTS[id];
    if (!test(text)) return { id, label, found: false, tip };
    // The first match with a quotable sentence around it. One sentence is quoted once; a second
    // part found there shows its own word group, or else just "zit erin".
    const matches = find?.(text).map((match) => match.trim()) ?? [];
    const quote = [...matches.map((m) => quoteAround(text, m, label)), ...matches.map((m) => groupBefore(text, m))].find(
      (q) => q !== undefined && !used.has(q),
    );
    if (quote) used.add(quote);
    return { id, label, found: true, ...(quote ? { quote } : {}) };
  });
  const missing = parts.filter((p) => !p.found);
  const summary =
    missing.length === 0
      ? "Alle onderdelen van dit level staan erin. Kijk zelf nog: past je prompt bij de opdracht?"
      : missing.length === parts.length
        ? "Dit is nog een begin. Voeg de onderdelen hieronder toe."
        : `Dit mist nog: ${listed(missing.map((p) => `“${p.label}”`))}. Kijk ook of je prompt bij de opdracht past.`;
  return { summary, parts, warnings: warnings(text) };
}

/** Rule-based coach: no network, no model, no key. */
export const localCoach: PromptCoach = {
  review: async (input) => reviewLocally(input),
};
