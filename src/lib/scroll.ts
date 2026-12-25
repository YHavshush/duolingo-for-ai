/** Where to scroll after "Controleer", so the answer sits in the room above the sheet. */
export type Box = { top: number; bottom: number };

type Targets = {
  /** The learner's mistakes, in reading order. */
  wrong: Box[];
  /** Right options the learner did not pick. */
  missed: Box[];
  right?: Box;
  /** The example output of the right option. */
  more?: Box;
};

const MARGIN = 8;

/**
 * The first mistake comes first, then what was missed (or the right answer). The other boxes
 * join while everything still fits. `fits` is false when those first two do not fit together:
 * then the screen starts at the mistake, or at the one right answer when that is higher up.
 */
export function planScroll({ wrong, missed, right, more }: Targets, room: number): { by: number; fits: boolean } {
  const answer = missed[0] ?? right;
  const first = wrong[0] ?? answer;
  if (!first) return { by: 0, fits: true };
  const join = (a: Box, b: Box) => ({ top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom) });
  const fitsIn = (b: Box) => b.bottom - b.top + MARGIN <= room;

  let span = join(first, answer ?? first);
  // One right answer above the pick goes first: "Meer" only points down.
  if (!fitsIn(span)) return { by: (missed[0] ? first : span).top - MARGIN, fits: false };
  for (const box of [...wrong.slice(1), ...missed.slice(1)]) {
    if (fitsIn(join(span, box))) span = join(span, box);
  }
  const top = span.top - MARGIN;
  // The example output shows as far as it can without pushing the mistake off the screen.
  const bottom = more ? Math.min(Math.max(span.bottom, more.bottom), top + room) : span.bottom;
  // Move only as far as needed.
  return { by: top < 0 ? top : Math.max(0, bottom - room), fits: true };
}

/**
 * A scroll that would cut a block in half under the header: scroll on until it is gone, or less
 * far when that would push the answer (at `answer`) under the header. `most` is how far the page
 * can still scroll: asking for more would leave the block cut at the end of the page.
 */
export function wholeBlocks(by: number, blocks: Box[], answer: number, most = Infinity): number {
  const to = Math.min(by, most);
  const cut = blocks.find((b) => b.top < to && b.bottom > to);
  if (!cut || by <= 0) return to;
  return cut.bottom <= Math.min(answer, most) ? cut.bottom : cut.top;
}

/** The fade under the header (`.soft-under`). */
const SOFT_EDGE = 8;

/** A block that would start inside that fade loses its top edge: scroll that much less. */
export function clearOfEdge(by: number, blocks: Box[]): number {
  const faded = by > 0 ? blocks.find((b) => b.top >= by && b.top < by + SOFT_EDGE) : undefined;
  return faded ? faded.top - SOFT_EDGE : by;
}
