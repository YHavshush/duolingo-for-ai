/** How an explanation card is laid out: a heading, and short pages instead of one wall of text. */

const PAGE_WORDS = 40;
const words = (text: string) => text.split(/[\s|]+/).filter((w) => w && !/^-+$/.test(w)).length;

/** A card that opens with a bold phrase ending in punctuation gets that phrase as its heading. */
export function cardHeading(text: string): { heading: string | null; body: string } {
  const lead = /^\*\*([^*\n]+?)[.:]\*\*[ \n]*/.exec(text) ?? /^\*\*([^*\n]+?\?)\*\*[ \n]*/.exec(text);
  if (!lead) return { heading: null, body: text };
  const body = text.slice(lead[0].length);
  return { heading: lead[1], body: body.charAt(0).toUpperCase() + body.slice(1) };
}

/** Sentence ends, but not inside quotes, brackets or bold text. */
function sentences(line: string): string[] {
  const out: string[] = [];
  let from = 0;
  // A remark in brackets stays with the sentence before it.
  for (const end of line.matchAll(/[.?!](?= [^(])/g)) {
    const head = line.slice(0, end.index + 1);
    const open = (head.match(/"/g)?.length ?? 0) % 2 || (head.match(/\*\*/g)?.length ?? 0) % 2;
    if (open || head.lastIndexOf("(") > head.lastIndexOf(")")) continue;
    out.push(line.slice(from, end.index + 1).trim());
    from = end.index + 1;
  }
  out.push(line.slice(from).trim());
  return out.filter(Boolean);
}

/**
 * Splits a long text into pages of at most about 40 words, at line breaks. Only a longer
 * paragraph is split, at sentence ends. A list stays together with the line that introduces it.
 */
export function cardPages(text: string): string[] {
  if (words(text) <= PAGE_WORDS + 5) return [text];
  const lines = text.split("\n");
  const isItem = (line = "") => /^(- |\d+\. )/.test(line);
  const blocks: { text: string; joinWith: string }[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (isItem(lines[i]) || isItem(lines[i + 1])) {
      const group = [lines[i]];
      while (isItem(lines[i + 1])) group.push(lines[++i]);
      blocks.push({ text: group.join("\n"), joinWith: "\n" });
    } else if (words(lines[i]) <= PAGE_WORDS) {
      // A paragraph is one thought: it moves to the next page as a whole.
      if (lines[i].trim()) blocks.push({ text: lines[i].trim(), joinWith: "\n" });
    } else {
      sentences(lines[i]).forEach((s, n) => blocks.push({ text: s, joinWith: n ? " " : "\n" }));
    }
  }
  const pages: string[] = [];
  for (const block of blocks) {
    const last = pages.at(-1);
    if (last !== undefined && words(last) + words(block.text) <= PAGE_WORDS) pages[pages.length - 1] += block.joinWith + block.text;
    else pages.push(block.text);
  }
  return pages;
}
