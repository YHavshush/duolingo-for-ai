// Grading for the old scaffold lesson player. Goes away when the UI moves to the curriculum types.
import type { Answer, Puzzle } from "@/content/legacy/types";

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

/** True when the player has given a full answer and may press "Controleer". */
export function isComplete(puzzle: Puzzle, answer: Answer | null): boolean {
  if (!answer || answer.kind !== puzzle.kind) return false;
  if (answer.kind === "order") return answer.orderedIds.length === (puzzle as { blocks: unknown[] }).blocks.length;
  if (answer.kind === "fill") return answer.chosenIds.length === (puzzle as { answerIds: unknown[] }).answerIds.length;
  return true;
}
