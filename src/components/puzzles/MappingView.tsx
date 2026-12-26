"use client";

import type { FeaturePuzzle, LabelPuzzle, MatchPuzzle, SortPuzzle } from "@/content/types";
import { gradeItems, shuffled } from "@/lib/game";
import { Picked } from "../ui";
import type { PuzzleViewProps } from "./types";

type Mapping = LabelPuzzle | MatchPuzzle | SortPuzzle | FeaturePuzzle;

/** Give every item one target: wat-is-dit-stuk, koppel, sorteer and welke-functie. */
export function MappingView({ puzzle, answer, checked, onAnswer, seed }: PuzzleViewProps<Mapping>) {
  const mapping = answer && "mapping" in answer ? answer.mapping : {};
  const grades = checked && answer ? gradeItems(puzzle, answer) : null;
  // Three answers, or four very short ones, share a row, each as wide as its word needs.
  const letters = puzzle.targets.reduce((sum, t) => sum + t.text.length, 0);
  const row = puzzle.targets.length === 3 || (puzzle.targets.length === 4 && letters <= 18);
  // In two columns a last odd button takes the full width.
  const columns = row ? "grid-flow-col auto-cols-auto gap-2" : "grid-cols-2 gap-3 [&>:last-child:nth-child(odd)]:col-span-2";

  // Under a full-width last button: its shadow takes 4 of the padding, so it gets more.
  const lone = !row && puzzle.targets.length % 2 === 1;

  return (
    <ol className="flex flex-col gap-3">
      {shuffled(puzzle.items, seed).map((item) => {
        const chosen = mapping[item.id];
        return (
          <li key={item.id} className={`card flex flex-col gap-2 !p-3 ${lone ? "!pb-[17px]" : ""}`} data-wrong={grades && !grades[item.id] ? "" : undefined}>
            <p id={`item-${item.id}`} className="whitespace-pre-line">
              {grades && <span className="sr-only">{grades[item.id] ? "Goed beantwoord: " : "Fout beantwoord: "}</span>}
              {item.text}
            </p>
            <div role="group" aria-labelledby={`item-${item.id}`} className={`grid ${columns}`}>
              {puzzle.targets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="opt opt-small relative !min-h-11 !px-1 !py-1.5 break-words"
                  disabled={checked}
                  aria-pressed={chosen === t.id}
                  data-state={
                    checked ? (t.id === item.targetId ? "ok" : chosen === t.id ? "err" : undefined) : undefined
                  }
                  onClick={() => onAnswer({ type: puzzle.type, mapping: { ...mapping, [item.id]: t.id } })}
                >
                  {checked && chosen === t.id && <Picked ok={t.id === item.targetId} />}
                  {t.text}
                </button>
              ))}
            </div>
            {/* The green button shows it; said in words for who does not see the colour. */}
            {grades && !grades[item.id] && (
              <p className="sr-only">Goed antwoord: {puzzle.targets.find((t) => t.id === item.targetId)?.text}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
