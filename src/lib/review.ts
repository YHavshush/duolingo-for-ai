/** Missed questions come back on a later day, in a short review. Pure rules; the screens only draw them. */
import { levels } from "@/content/levels";
import type { Level, PuzzleSlot } from "@/content/types";
import { localDay } from "./game";

/** A question to repeat, by puzzle slot id, from the local day `due` ("YYYY-MM-DD") on. */
export type ReviewItem = { id: string; due: string };

export const REVIEW_MIN = 3;
export const REVIEW_MAX = 5;

export function dayAfter(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + 1));
}

/** Plans the missed questions for tomorrow. One that was waiting already moves to tomorrow too. */
export function addMissed(items: ReviewItem[], missed: string[], today: string): ReviewItem[] {
  const due = dayAfter(today);
  return [...items.filter((i) => !missed.includes(i.id)), ...[...new Set(missed)].map((id) => ({ id, due }))];
}

/**
 * The questions of today's review, the longest waiting first; empty when nothing is due.
 * With fewer than three due, other questions from the same levels fill it up,
 * then those from earlier levels. Only right after the very first level it can stay shorter.
 */
export function reviewSlots(items: ReviewItem[], today: string): PuzzleSlot[] {
  const all = levels.flatMap((l) => l.puzzles);
  const due = items
    .filter((i) => i.due <= today)
    .sort((a, b) => a.due.localeCompare(b.due))
    // A question can be gone after a content update.
    .flatMap((i) => all.find((p) => p.id === i.id) ?? [])
    .slice(0, REVIEW_MAX);
  if (due.length === 0 || due.length >= REVIEW_MIN) return due;
  // One missed today must wait for tomorrow, so it is no filler either.
  const waiting = new Set(items.map((i) => i.id));
  const sources = levels.filter((l) => l.puzzles.some((p) => due.includes(p)));
  // Earlier levels are finished too: the path opens one level at a time.
  const earlier = levels.slice(0, levels.indexOf(sources[0])).reverse();
  const fillers = [...sources, ...earlier].flatMap((l) => l.puzzles).filter((p) => !waiting.has(p.id));
  return [...due, ...fillers.slice(0, REVIEW_MIN - due.length)];
}

/** After a review: right on the first try is done, missed comes back tomorrow. */
export function finishReview(items: ReviewItem[], asked: string[], missed: string[], today: string): ReviewItem[] {
  return addMissed(items.filter((i) => !asked.includes(i.id)), missed, today);
}

/** The level a question belongs to. */
export function levelOf(slotId: string): Level | undefined {
  return levels.find((l) => l.puzzles.some((p) => p.id === slotId));
}

/** The review in the shape of a level, so that the lesson screens can play it. */
export function reviewLevel(slots: PuzzleSlot[]): Level {
  const none = { intro: "", prompt: "" };
  return {
    id: "herhaling",
    section: 0,
    kind: "level",
    title: "Even opfrissen",
    cards: [],
    puzzles: slots,
    yourTurn: { kantoor: none, student: none },
    verify: [],
  };
}
