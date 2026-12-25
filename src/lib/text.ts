/** Small text helpers, so lesson texts read as sentences wherever they are shown. */

/** Under the result: what happens with the missed questions. `accuracy` is the share right the first time, in percent. */
export function comebackLine(accuracy: number, questions: number): string | null {
  if (accuracy >= 100) return null;
  const one = Math.round(((100 - accuracy) * questions) / 100) === 1;
  return `Je ${one ? "foute vraag komt" : "foute vragen komen"} morgen terug in een korte herhaling.`;
}

/** Starts with a capital, also behind a quote mark, bracket or bold mark. */
export function capital(text: string): string {
  if (text.startsWith("één")) return `Eén${text.slice(3)}`;
  return text.replace(/^(["'“‘*(]*)(\p{Ll})/u, (_, lead: string, letter: string) => lead + letter.toUpperCase());
}

/** A situation written as a fragment still reads as a sentence. */
export function asSentence(text: string): string {
  const out = capital(text);
  return /[.?!:"”`)]$/.test(out) ? out : `${out}.`;
}

/** An example answer written on one line: every bullet, number, bold label or note after a quote gets its own line. */
export function answerLines(text: string): string {
  const lines = text
    .replace(/ (?=• )/g, "\n")
    .replace(/([.?!)]) (?=\*\*[^*]+:\*\*)/g, "$1\n")
    .replace(/(["”]) (?=\([^)]*\)$)/, "$1\n");
  return /^["']?1\. /.test(lines) ? lines.replace(/ (?=\d\. )/g, "\n") : lines;
}

/** The first table in a text, with what stands before and after it. */
export function splitTable(text: string): { before: string; table: NonNullable<ReturnType<typeof parseTable>>; after: string } | null {
  const found = /(?:^\|.*\|[ \t]*(?:\n|$)){3,}/m.exec(text);
  const table = found && parseTable(found[0].replace(/[ \t]+$/gm, ""));
  if (!table) return null;
  return { before: text.slice(0, found.index).trim(), table, after: text.slice(found.index + found[0].length).trim() };
}

/** "| a | b |" lines with a dashes line under the first; null for any other text. */
export function parseTable(text: string): { head: string[]; rows: string[][] } | null {
  const lines = text.trim().split("\n");
  if (lines.length < 3 || !lines.every((l) => /^\|.*\|$/.test(l)) || !/^[|\s:-]+$/.test(lines[1])) return null;
  const cells = (line: string) => line.slice(1, -1).split("|").map((c) => c.trim());
  return { head: cells(lines[0]), rows: lines.slice(2).map(cells) };
}
