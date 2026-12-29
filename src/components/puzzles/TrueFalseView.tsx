"use client";

import type { TrueFalsePuzzle } from "@/content/types";
import { gradeItems } from "@/lib/game";
import { capital } from "@/lib/text";
import { Picked } from "../ui";
import type { PuzzleViewProps } from "./types";

/** waar-of-niet-waar: judge every statement; each gets its own "waarom". */
export function TrueFalseView({ puzzle, answer, checked, onAnswer }: PuzzleViewProps<TrueFalsePuzzle>) {
  const values = answer && "values" in answer ? answer.values : {};

  const grades = checked && answer ? gradeItems(puzzle, answer) : null;

  return (
    <ol className="flex flex-col gap-3">
      {puzzle.statements.map((s) => {
        const value = values[s.id];
        return (
          <li key={s.id} className="card flex flex-col gap-2 !p-3" data-wrong={grades && !grades[s.id] ? "" : undefined}>
            <p>
              {grades && <span className="sr-only">{grades[s.id] ? "Goed beantwoord: " : "Fout beantwoord: "}</span>}
              {s.text}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[true, false].map((option) => (
                <button
                  key={String(option)}
                  type="button"
                  className="opt opt-small relative !min-h-11 !py-1"
                  disabled={checked}
                  aria-pressed={value === option}
                  data-state={
                    checked ? (option === s.isTrue ? "ok" : value === option ? "err" : undefined) : undefined
                  }
                  onClick={() => onAnswer({ type: "waar-of-niet-waar", values: { ...values, [s.id]: option } })}
                >
                  {/* The tick sits on what was tapped: before the sentence it read as "this sentence is true". */}
                  {checked && value === option && <Picked ok={option === s.isTrue} />}
                  {option ? "Waar" : "Niet waar"}
                </button>
              ))}
            </div>
            {checked && (
              <p className="text-sm">
                <strong>{s.isTrue ? "Waar" : "Niet waar"}:</strong> {capital(s.why)}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
