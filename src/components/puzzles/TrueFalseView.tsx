"use client";

import type { TrueFalsePuzzle } from "@/content/types";
import type { PuzzleViewProps } from "./types";

/** waar-of-niet-waar: judge every statement; each gets its own "waarom". */
export function TrueFalseView({ puzzle, answer, checked, onAnswer }: PuzzleViewProps<TrueFalsePuzzle>) {
  const values = answer && "values" in answer ? answer.values : {};

  return (
    <ol className="flex flex-col gap-4">
      {puzzle.statements.map((s) => {
        const value = values[s.id];
        return (
          <li key={s.id} className="card flex flex-col gap-3">
            <p>{s.text}</p>
            <div className="grid grid-cols-2 gap-3">
              {[true, false].map((option) => (
                <button
                  key={String(option)}
                  type="button"
                  className="opt opt-small"
                  disabled={checked}
                  aria-pressed={value === option}
                  data-state={
                    checked ? (option === s.isTrue ? "ok" : value === option ? "err" : undefined) : undefined
                  }
                  onClick={() => onAnswer({ type: "waar-of-niet-waar", values: { ...values, [s.id]: option } })}
                >
                  {option ? "Waar" : "Niet waar"}
                </button>
              ))}
            </div>
            {checked && (
              <p className="text-sm">
                <strong>{s.isTrue ? "Waar" : "Niet waar"}:</strong> {s.why}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
