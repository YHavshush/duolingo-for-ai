import { TASKS } from "@/content/tasks";
import { curlyQuotes } from "@/lib/text";
import { locate, trimQuote } from "./quote";
import { PARTS, RUBRICS, type PartId } from "./rubric";
import type { CoachFeedback, CoachInput, CoachPart, PromptCoach } from "./types";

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

/**
 * "De lezer moet [actie]" is no goal yet. The tip for a quote that has only a few words left
 * without its blanks, which do not do the part themselves; a whole sentence around a blank is enough.
 */
export function blankTip(quote: string, test: (text: string) => boolean): string | undefined {
  const blanks = unfilledBlanks(quote);
  if (!blanks.length) return undefined;
  const rest = blanks.reduce((text, blank) => text.replace(blank, " "), quote);
  const left = rest.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return left <= 3 && !test(rest) ? `Vul ${blanks[0]} nog in.` : undefined;
}

/**
 * A match of the word rules that stops inside a blank ("aan [ontvanger") runs on to its end, and a
 * match that starts inside one ("situatie]" in "[situatie]") is the whole blank: a word in a blank is no part.
 */
function closeBlank(text: string, quote: string): string {
  const from = text.indexOf(quote);
  if (from < 0) return quote;
  const open = text.lastIndexOf("[", from);
  const inside = open >= 0 && !text.slice(open, from).includes("]");
  if (!inside && !/\[[^\]]*$/.test(quote)) return quote;
  const end = text.indexOf("]", inside ? from : from + quote.length);
  if (end < 0) return quote;
  return text.slice(inside ? open : from, Math.max(end + 1, from + quote.length));
}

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

/** The same in English, which a prompt may use. "ten" is also Dutch ("ten minste"), so only before what is counted. */
const ENGLISH_NUMBER = /(?<![\p{L}\p{N}])(?:two|three|four|five|six|seven|eight|nine|ten(?= (?:\p{L}+ )?(?:sentences|lines|words|points|bullets|questions)(?!\p{L})))(?![\p{L}\p{N}])/iu;

/**
 * What a task counts ("3 zinnen"), and whether the prompt asks for it: "yes", "no" when the number
 * is nowhere in it, "unsure" when the number is there for something else or the prompt has an English
 * number. Null when the task asks the assistant for no number: one before "vraag" or "laat" ("Noem 3
 * taken") is what the learner lists.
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
    : new RegExp(number, "iu").test(prompt) || ENGLISH_NUMBER.test(prompt)
      ? "unsure"
      : "no";
  return { what: `${count} ${noun}`, asked };
}

/** Said by both coaches when nothing is left to do; only then is the robot proud. */
export const ALL_THERE = "Alles zit erin";

const listed = (names: string[]) => names.join(", ").replace(/, ([^,]*)$/, " en $1");

/**
 * The heading of both coaches while something is missing; `also` is what no part stands for.
 * `praise` adds "Goed begin." when some parts are there; the simple check cannot judge the subject, so it turns that off.
 */
export function missingHeading(parts: CoachPart[], also: string[] = [], { praise = true } = {}): string {
  const missing = parts.filter((p) => !p.found).map((p) => PARTS[p.id as PartId].name);
  const start = praise && missing.length < parts.length ? "Goed begin. " : "";
  return `${start}Dit mist nog: ${listed([...missing, ...also])}.`;
}

/** The heading of both coaches when all parts are there but blanks are still to be filled in. */
export const BLANKS_LEFT = "Goede opzet! Vul de lege plekken nog in.";

export function reviewLocally({ levelId, persona, prompt }: CoachInput): CoachFeedback {
  const rubric = RUBRICS[levelId];
  if (!rubric) throw new Error(`No rubric for level "${levelId}"`);
  const text = prompt.trim();
  const used = new Set<string>();
  const parts = rubric.map((id) => {
    const { label, tip, test, find } = PARTS[id];
    if (!test(text)) return { id, label, found: false, tip: curlyQuotes(tip) };
    const matches = (find?.(text) ?? []).map((q) => trimQuote(closeBlank(text, q))).filter(Boolean);
    const filled = matches.filter((q) => !blankTip(q, test));
    // A part that rests only on a blank is still to be filled in.
    if (matches.length && !filled.length) return { id, label, found: false, tip: blankTip(matches[0], test) };
    // The same words are shown for one part only, and never just the label ("doel"). A lone word comes last.
    const quotes = filled.filter((q) => !used.has(q) && q.toLowerCase() !== label.toLowerCase());
    const quote = quotes.find((q) => /\s/.test(q)) ?? quotes[0];
    if (quote) used.add(quote);
    return { id, label, found: true, ...(quote ? { quote } : {}) };
  });
  const count = askedCount(TASKS[levelId]?.[persona] ?? "", text);
  const all =
    count?.asked === "no"
      ? `Vraag ook nog om ${count.what}.`
      : `${ALL_THERE}${count?.asked === "yes" ? `, ook je ${count.what}` : ""}.`;
  // These rules cannot judge the subject, so a prompt with all parts is still to be held against the task.
  const summary = parts.some((p) => !p.found)
    ? // A missing number is one more thing in the list.
      missingHeading(parts, count?.asked === "no" ? [count.what] : [], { praise: false })
    : unfilledBlanks(text).length
      ? BLANKS_LEFT
      : `${all} Kijk zelf of het bij de opdracht past.`;
  return { summary, parts, warnings: warnings(text), simple: true };
}

/** Rule-based coach: no network, no model, no key. */
export const localCoach: PromptCoach = {
  review: async (input) => reviewLocally(input),
};
