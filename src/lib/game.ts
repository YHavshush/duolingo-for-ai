import type { Answer, Puzzle } from "@/content/types";

export const XP_PER_CORRECT = 10;
export const PERFECT_BONUS = 20;

export function checkAnswer(puzzle: Puzzle, answer: Answer): boolean {
  switch (puzzle.kind) {
    case "pick-better":
      return answer.kind === "pick-better" && answer.chosenId === puzzle.correctId;
    case "spot-flaw":
      return answer.kind === "spot-flaw" && answer.chosenId === puzzle.correctId;
    case "order":
      return (
        answer.kind === "order" &&
        answer.orderedIds.length === puzzle.blocks.length &&
        puzzle.blocks.every((b, i) => answer.orderedIds[i] === b.id)
      );
    case "fill":
      return (
        answer.kind === "fill" &&
        answer.chosenIds.length === puzzle.answerIds.length &&
        puzzle.answerIds.every((id, i) => answer.chosenIds[i] === id)
      );
  }
}

export function lessonXp(correct: number, mistakes: number): number {
  return correct * XP_PER_CORRECT + (mistakes === 0 ? PERFECT_BONUS : 0);
}

/** Days are local calendar dates as "YYYY-MM-DD". */
function dayNumber(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function nextStreak(current: number, lastDay: string | null, today: string): number {
  if (!lastDay) return 1;
  const gap = dayNumber(today) - dayNumber(lastDay);
  if (gap <= 0) return Math.max(current, 1);
  if (gap === 1) return current + 1;
  return 1;
}

export function localDay(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Deterministic shuffle so server and client render the same order. */
export function shuffled<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** True when the player has given a full answer and may press "Controleer". */
export function isComplete(puzzle: Puzzle, answer: Answer | null): boolean {
  if (!answer || answer.kind !== puzzle.kind) return false;
  if (answer.kind === "order") return answer.orderedIds.length === (puzzle as { blocks: unknown[] }).blocks.length;
  if (answer.kind === "fill") return answer.chosenIds.length === (puzzle as { answerIds: unknown[] }).answerIds.length;
  return true;
}
