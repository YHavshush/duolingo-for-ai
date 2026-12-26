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
  return /^["'“]?1\. /.test(lines) ? lines.replace(/ (?=\d\. )/g, "\n") : lines;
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

/**
 * One kind of quote mark on screen: 'woord' and "zin" become “woord” and “zin”. An apostrophe
 * stays (foto's, z'n, 's ochtends, 4 P's).
 */
export function curlyQuotes(text: string): string {
  return text
    .replace(/(^|[\s([*:"“])'(?![stnmkr]\s)([^\n]*?\S)'(?![\p{L}\p{N}])/gu, "$1“$2”")
    .replace(/"([^"]*)"/g, "“$1”");
}

/**
 * A level as it is shown. Only on the way to the screen: `yourTurn` stays as written, because the
 * learner copies from it.
 */
export function curlyLevel<T>(level: T): T {
  if (typeof level === "string") return curlyQuotes(level) as T;
  if (Array.isArray(level)) return level.map(curlyLevel) as T;
  if (!level || typeof level !== "object") return level;
  return Object.fromEntries(Object.entries(level).map(([key, value]) => [key, key === "yourTurn" ? value : curlyLevel(value)])) as T;
}

/**
 * A quote as the feedback list shows it: a long one is cut after a whole word, with "…". Only for
 * the screen; the text that was judged stays as it is.
 */
export function shortQuote(quote: string, max = 60): string {
  const text = quote.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const space = cut.lastIndexOf(" ");
  // One endless word is cut where it is.
  return `${(space > 0 ? cut.slice(0, space) : text.slice(0, max)).replace(/[\s,;:.!?–—-]+$/, "")}…`;
}
