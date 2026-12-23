"use client";

import type { FeaturePuzzle, LabelPuzzle, MatchPuzzle, SortPuzzle } from "@/content/types";
import { shuffled } from "@/lib/game";
import type { PuzzleViewProps } from "./types";

type Mapping = LabelPuzzle | MatchPuzzle | SortPuzzle | FeaturePuzzle;

/** Give every item one target: wat-is-dit-stuk, koppel, sorteer and welke-functie. */
export function MappingView({ puzzle, answer, checked, onAnswer, seed }: PuzzleViewProps<Mapping>) {
  const mapping = answer && "mapping" in answer ? answer.mapping : {};
  const columns = puzzle.targets.length === 3 ? "grid-cols-3 gap-2" : "grid-cols-2 gap-3";

  return (
    <ol className="flex flex-col gap-4">
      {shuffled(puzzle.items, seed).map((item) => {
        const chosen = mapping[item.id];
        return (
          <li key={item.id} className="card flex flex-col gap-3">
            <p className="font-bold" id={`item-${item.id}`}>
              {item.text}
            </p>
            <div role="group" aria-labelledby={`item-${item.id}`} className={`grid ${columns}`}>
              {puzzle.targets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`opt opt-small !px-1 break-words ${puzzle.targets.length === 3 ? "text-xs" : ""}`}
                  disabled={checked}
                  aria-pressed={chosen === t.id}
                  data-state={
                    checked ? (t.id === item.targetId ? "ok" : chosen === t.id ? "err" : undefined) : undefined
                  }
                  onClick={() => onAnswer({ type: puzzle.type, mapping: { ...mapping, [item.id]: t.id } })}
                >
                  {t.text}
                </button>
              ))}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
