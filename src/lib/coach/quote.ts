import type { CoachPart } from "./types";

/** The piece of `prompt` that equals `quote` (ignoring case), or undefined when it is not in there. */
export function verbatim(prompt: string, quote: unknown): string | undefined {
  if (typeof quote !== "string" || !quote.trim()) return undefined;
  return locate(prompt, quote.trim())?.[0];
}

/**
 * A quote without loose punctuation at its ends and without a bullet in front; a closing full stop,
 * "!" or "?" and closing quotes or brackets stay.
 */
export const trimQuote = (quote: string) => quote.replace(/^[\s,;:.!?–—•*-]+|[\s,;:–—-]+$/g, "");

/** Where `piece` stands in the text as whole words, ignoring case: "leg" is not in "collega". */
export function locate(text: string, piece: string): RegExpExecArray | null {
  const escaped = piece.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const before = /^[\p{L}\p{N}]/u.test(piece) ? "(?<![\\p{L}\\p{N}])" : "";
  const after = /[\p{L}\p{N}]$/u.test(piece) ? "(?![\\p{L}\\p{N}])" : "";
  return new RegExp(before + escaped + after, "iu").exec(text);
}

export type Segment = { text: string; ids: string[] };

export type Mark = { text: string; id?: string };

/**
 * The prompt with every piece given to one part, for the colours. Where parts overlap the
 * shortest quote wins, so a part never swallows another. One part over the whole prompt marks
 * nothing: a prompt in a single colour shows no parts.
 */
export function marks(prompt: string, parts: CoachPart[]): Mark[] {
  const length = (id: string) => parts.find((p) => p.id === id)?.quote?.length ?? 0;
  const out: Mark[] = [];
  const add = (text: string, id?: string) => {
    const last = out.at(-1);
    if (last && last.id === id) last.text += text;
    else if (text) out.push(id ? { text, id } : { text });
  };
  for (const { text, ids } of segments(prompt, parts)) {
    const id = ids.toSorted((a, b) => length(a) - length(b))[0];
    const words = text.trim();
    if (!id || !words) {
      add(text);
      continue;
    }
    // Spaces at the ends stay plain, so two neighbours are seen as two pieces.
    const at = text.indexOf(words);
    add(text.slice(0, at));
    add(words, id);
    add(text.slice(at + words.length));
  }
  const marked = out.filter((m) => m.id);
  const rest = out.filter((m) => !m.id).some((m) => /[\p{L}\p{N}]/u.test(m.text));
  return !rest && new Set(marked.map((m) => m.id)).size === 1 ? [{ text: prompt }] : out;
}

/**
 * What the list says about a part: from its first to its last marked piece, so words of
 * another part at the ends are left out. Never a loose word when there was more.
 */
export function shownQuote(pieces: Mark[], { id, quote }: CoachPart): string | undefined {
  const at = pieces.flatMap((m, i) => (m.id === id ? [i] : []));
  if (at.length === 0) return quote;
  const text = pieces.slice(at[0], at.at(-1)! + 1).map((m) => m.text).join("");
  return /\s/.test(text) ? text : quote;
}

/** Cuts the prompt where a quoted part starts or ends; `ids` are the parts covering each piece. */
export function segments(prompt: string, parts: CoachPart[]): Segment[] {
  const spans = parts.flatMap(({ id, quote }) => {
    const start = quote ? (locate(prompt, quote)?.index ?? -1) : -1;
    return start < 0 ? [] : [{ id, start, end: start + quote!.length }];
  });
  const cuts = [...new Set([0, prompt.length, ...spans.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b);
  return cuts.slice(1).map((end, i) => {
    const start = cuts[i];
    const ids = spans.filter((s) => s.start <= start && s.end >= end).map((s) => s.id);
    return { text: prompt.slice(start, end), ids };
  });
}
