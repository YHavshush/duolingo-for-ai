import type { CoachPart } from "./types";

/** The piece of `prompt` that equals `quote` (ignoring case), or undefined when it is not in there. */
export function verbatim(prompt: string, quote: unknown): string | undefined {
  if (typeof quote !== "string" || !quote.trim()) return undefined;
  const escaped = quote.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(escaped, "iu").exec(prompt)?.[0];
}

export type Segment = { text: string; ids: string[] };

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
