"use client";

import type { MissingPuzzle } from "@/content/types";
import { shuffled } from "@/lib/game";
import { Rich } from "../ui";
import type { PuzzleViewProps } from "./types";

/** wat-mist-er: tap one or more missing parts. */
export function MissingView({ puzzle, answer, checked, onAnswer, seed }: PuzzleViewProps<MissingPuzzle>) {
  const chosen = answer && "choiceIds" in answer ? answer.choiceIds : [];
  const toggle = (id: string) => {
    const next = !puzzle.multiple ? [id] : chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id];
    onAnswer({ type: "wat-mist-er", choiceIds: next });
  };

  return (
    <div className="flex flex-col gap-4">
      {puzzle.prompt && (
        <div className="quote">
          <p className="eyebrow">De prompt</p>
          <Rich text={puzzle.prompt} />
        </div>
      )}
      {puzzle.multiple && <p className="text-sm font-bold text-ink-muted">Kies alles wat past.</p>}
      {shuffled(puzzle.options, seed).map((o) => {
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
            onClick={() => toggle(o.id)}
          >
            <em aria-hidden="true">{picked || (checked && right) ? "✓" : ""}</em>
            <span>{o.text}</span>
          </button>
        );
      })}
    </div>
  );
}
