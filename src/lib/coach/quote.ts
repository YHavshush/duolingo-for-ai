import type { CoachPart } from "./types";

/** The piece of `prompt` that equals `quote` (ignoring case), or undefined when it is not in there. */
export function verbatim(prompt: string, quote: unknown): string | undefined {
  if (typeof quote !== "string" || !quote.trim()) return undefined;
  const escaped = quote.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(escaped, "iu").exec(prompt)?.[0];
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

/** Cuts the prompt where a quoted part starts or ends; `ids` are the parts covering each piece. */
export function segments(prompt: string, parts: CoachPart[]): Segment[] {
  const spans = parts.flatMap(({ id, quote }) => {
    const start = quote ? prompt.indexOf(quote) : -1;
    return start < 0 ? [] : [{ id, start, end: start + quote!.length }];
  });
  const cuts = [...new Set([0, prompt.length, ...spans.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b);
  return cuts.slice(1).map((end, i) => {
    const start = cuts[i];
    const ids = spans.filter((s) => s.start <= start && s.end >= end).map((s) => s.id);
    return { text: prompt.slice(start, end), ids };
  });
}
