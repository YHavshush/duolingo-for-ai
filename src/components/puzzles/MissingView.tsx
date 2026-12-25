"use client";

import type { MissingPuzzle } from "@/content/types";
import { gradeItems, keptTogether, shuffled } from "@/lib/game";
import { Mark, Rich } from "../ui";
import type { PuzzleViewProps } from "./types";

/** wat-mist-er: tap one or more missing parts. */
export function MissingView({ puzzle, answer, checked, onAnswer, seed }: PuzzleViewProps<MissingPuzzle>) {
  const chosen = answer && "choiceIds" in answer ? answer.choiceIds : [];
  const toggle = (id: string) => {
    const next = !puzzle.multiple ? [id] : chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id];
    onAnswer({ type: "wat-mist-er", choiceIds: next });
  };

  const grades = checked && answer ? gradeItems(puzzle, answer) : null;

  return (
    <div className="flex flex-col gap-4">
      {puzzle.prompt && (
        <div className="quote">
          <p className="eyebrow">De prompt</p>
          <Rich text={puzzle.prompt} />
        </div>
      )}
      {puzzle.multiple && <p className="text-sm font-bold text-ink-muted">Kies alles wat past.</p>}
      {/* One right answer: nothing moves and the letters stay, as with any other choice. */}
      {(grades && puzzle.multiple ? keptTogether(shuffled(puzzle.options, seed), [...chosen, ...puzzle.correctIds]) : shuffled(puzzle.options, seed)).map((o, i) => {
        const right = puzzle.correctIds.includes(o.id);
        const picked = chosen.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            className="opt"
            disabled={checked}
            aria-pressed={picked}
            data-state={checked ? (right ? "ok" : picked ? "err" : undefined) : undefined}
            data-wrong={grades && picked && !right ? "" : undefined}
            data-missed={grades && !picked && right ? "" : undefined}
            data-right={checked && right ? "" : undefined}
            onClick={() => toggle(o.id)}
          >
            {/* One right answer reads as A, B, C like any other choice; tick boxes only when more may be ticked. */}
            <em aria-hidden="true">
              {!puzzle.multiple ? "ABCDE"[i] : checked ? (right ? "✓" : picked ? "✗" : "") : picked ? "✓" : ""}
            </em>
            <span>
              {/* Options that rightly stayed untouched get no mark. */}
              {grades && (picked || right) && (
                <span className="sr-only">
                  <Mark ok={grades[o.id]} />
                </span>
              )}
              {o.text}
              {grades && !grades[o.id] && (
                <span className={`block text-sm font-extrabold ${right ? "" : "text-error-ink"}`}>
                  {!right ? "Hoort er niet bij" : puzzle.multiple ? "Dit hoorde er ook bij" : "Dit was het goede antwoord"}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
