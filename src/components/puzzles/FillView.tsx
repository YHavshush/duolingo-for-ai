"use client";

import type { FillPuzzle } from "@/content/types";
import { gradeItems, leadingPunctuation, shuffled } from "@/lib/game";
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
    // Seen as 16px: the card's lower edge takes 4 of the gap.
    <div className="flex flex-col gap-5">
      <p
        // Checked, the filled boxes stand 6px apart. Before that the lines stay close, so that all the words fit under it.
        className={`card whitespace-pre-line snug:!py-1.5 ${grades ? "leading-[38px]" : "leading-[2.2] snug:leading-[2]"}`}
        data-wrong={wrong ? "" : undefined}>
        {parts.map((part, i) => {
          const id = chosen[i];
          const look = !id
            ? "border-b-2 border-ink-muted"
            : grades
              ? grades[i]
                ? "rounded-sm bg-success-soft text-success-ink"
                : "rounded-sm bg-error-soft text-error-ink"
              : "rounded-sm bg-accent-soft text-accent-ink";
          // Punctuation after a gap stays on its line.
          const [mark] = leadingPunctuation(parts[i + 1] ?? "");
          return (
            <span key={i}>
              {i ? leadingPunctuation(part)[1] : part}
              {i < parts.length - 1 && (
                <span className="whitespace-nowrap">
                  <button
                    type="button"
                    // Checking widens nothing: the tick or cross (19px) takes half of the padding on each side,
                    // so that mark and word stand in the middle together.
                    className={`inline-block min-h-8 min-w-20 whitespace-normal align-baseline leading-8 font-extrabold ${grades ? "px-[10.5px]" : "px-5"} ${look}`}
                    disabled={checked || !id}
                    // After checking, the content (mark and word) is the name.
                    aria-label={grades ? undefined : id ? `Haal "${text(id)}" weg` : `Leeg vak ${i + 1}`}
                    onClick={() => set(chosen.slice(0, i))}
                  >
                    {grades && (
                      <span className="inline-block w-[19px] text-left">
                        <Mark ok={grades[i]} />
                      </span>
                    )}
                    {/* The line goes through the word, not through the cross. */}
                    <span className={grades && !grades[i] ? "line-through" : ""}>{id ? text(id) : "\u00a0"}</span>
                  </button>
                  {/* Beside the mistake: the whole sentence below can be out of view. */}
                  {grades && !grades[i] && (
                    <strong className="ml-1 text-success-ink">
                      <span className="sr-only">Goed: </span>
                      {text(puzzle.answerIds[i])}
                    </strong>
                  )}
                  {mark}
                </span>
              )}
            </span>
          );
        })}
      </p>
      {wrong && (
        <p className="quote whitespace-pre-line" data-right="">
          <strong>Zo hoort het: </strong>
          {parts.map((part, i) => part + (i < parts.length - 1 ? text(puzzle.answerIds[i]) : "")).join("")}
        </p>
      )}
      {!checked && (
        <div className="flex flex-wrap gap-3 snug:gap-x-2">
          {shuffled(puzzle.chips, seed).map((c) => (
            <button
              key={c.id}
              type="button"
              className="opt opt-small !w-auto min-w-12 snug:!min-h-11 disabled:border-dashed disabled:opacity-35 disabled:shadow-none"
              // Only words that are in the sentence fade; the others stay as they are.
              disabled={chosen.includes(c.id)}
              aria-disabled={chosen.length >= puzzle.answerIds.length || undefined}
              onClick={() => chosen.length < puzzle.answerIds.length && set([...chosen, c.id])}
            >
              {c.text}
            </button>
          ))}
        </div>
      )}
      {/* Below the words, so that they stay where they are. */}
      {!checked && chosen.length > 0 && (
        <p className="text-sm font-bold text-ink-muted">Weghalen? Tik op het woord in de zin.</p>
      )}
    </div>
  );
}
