"use client";

import type { FillPuzzle } from "@/content/types";
import { gradeItems, shuffled } from "@/lib/game";
import { Mark } from "../ui";
import type { PuzzleViewProps } from "./types";

/** vul-aan: tap chips to fill the blanks in order. */
export function FillView({ puzzle, answer, checked, onAnswer, seed }: PuzzleViewProps<FillPuzzle>) {
  const chosen = answer && "chipIds" in answer ? answer.chipIds : [];
  const parts = puzzle.template.split("___");
  const text = (id: string) => puzzle.chips.find((c) => c.id === id)?.text ?? "";
  const set = (chipIds: string[]) => onAnswer({ type: "vul-aan", chipIds });
  const grades = checked && answer ? gradeItems(puzzle, answer) : null;
  const wrong = grades !== null && Object.values(grades).includes(false);

  return (
    <div className="flex flex-col gap-5">
      <p className="card whitespace-pre-line leading-loose">
        {parts.map((part, i) => {
          const id = chosen[i];
          const look = !id
            ? "border-b-2 border-ink-muted"
            : grades
              ? grades[i]
                ? "bg-success-soft text-success-ink"
                : "bg-error-soft text-error-ink line-through"
              : "bg-accent-soft text-accent-ink";
          return (
            <span key={i}>
              {part}
              {i < parts.length - 1 && (
                <button
                  type="button"
                  className={`mx-1 inline-block min-h-11 min-w-20 rounded-sm px-2 align-baseline font-extrabold ${look}`}
                  disabled={checked || !id}
                  // After checking, the content (mark and word) is the name.
                  aria-label={grades ? undefined : id ? `Haal "${text(id)}" weg` : `Leeg vak ${i + 1}`}
                  onClick={() => set(chosen.slice(0, i))}
                >
                  {grades && (
                    <>
                      <Mark ok={grades[i]} />{" "}
                    </>
                  )}
                  {id ? text(id) : "\u00a0"}
                </button>
              )}
            </span>
          );
        })}
      </p>
      {wrong && (
        <p className="quote whitespace-pre-line">
          <strong>Goed: </strong>
          {parts.map((part, i) => part + (i < parts.length - 1 ? text(puzzle.answerIds[i]) : "")).join("")}
        </p>
      )}
      {!checked && (
        <div className="flex flex-wrap gap-3">
          {shuffled(puzzle.chips, seed).map((c) => (
            <button
              key={c.id}
              type="button"
              className="opt opt-small !w-auto min-w-12 disabled:opacity-40"
              disabled={chosen.includes(c.id) || chosen.length >= puzzle.answerIds.length}
              onClick={() => set([...chosen, c.id])}
            >
              {c.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
