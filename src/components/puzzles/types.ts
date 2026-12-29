import type { Answer } from "@/lib/game";
import type { Puzzle } from "@/content/types";

export type PuzzleViewProps<P extends Puzzle> = {
  puzzle: P;
  answer: Answer | null;
  /** The answer has been checked: show what was right. */
  checked: boolean;
  onAnswer: (a: Answer) => void;
  /** Same seed, same order. */
  seed: number;
  /** The question's tip, for a view that places it itself (bouw). */
  tip?: string;
};
