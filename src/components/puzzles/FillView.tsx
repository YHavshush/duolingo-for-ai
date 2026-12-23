"use client";

import { useMemo } from "react";
import type { Answer, FillBlank } from "@/content/legacy/types";
import { shuffled } from "@/lib/game";
import { ChipButton } from "../ui";

export function FillView({
  puzzle,
  answer,
  checked,
  onAnswer,
  seed,
}: {
  puzzle: FillBlank;
  answer: Answer | null;
  checked: boolean;
  onAnswer: (a: Answer | null) => void;
  seed: number;
}) {
  const chips = useMemo(() => shuffled(puzzle.chips, seed), [puzzle.chips, seed]);
  const chosen = answer?.kind === "fill" ? answer.chosenIds : [];
  const parts = puzzle.template.split("___");
  const text = (id: string) => puzzle.chips.find((c) => c.id === id)?.text ?? "";
  const set = (ids: string[]) => onAnswer(ids.length ? { kind: "fill", chosenIds: ids } : null);

  return (
    <div className="flex flex-col gap-6">
      <p className="rounded-2xl bg-surface p-4 text-lg leading-loose shadow-sm">
        {parts.map((part, i) => (
          <span key={i}>
            {part}
            {i < parts.length - 1 &&
              (() => {
                const id = chosen[i];
                const ok = checked && id === puzzle.answerIds[i];
                const cls = !id
                  ? "border-b-2 border-ink-2 text-ink-2"
                  : checked
                    ? ok
                      ? "bg-good-soft text-good"
                      : "bg-bad-soft text-bad line-through"
                    : "bg-accent-soft text-accent";
                return (
                  <button
                    type="button"
                    disabled={checked || !id}
                    onClick={() => set(chosen.slice(0, i))}
                    className={`mx-1 rounded-lg px-2 py-0.5 font-semibold ${cls}`}
                  >
                    {id ? text(id) : "\u00a0".repeat(10)}
                  </button>
                );
              })()}
          </span>
        ))}
      </p>
      {checked && chosen.some((id, i) => id !== puzzle.answerIds[i]) && (
        <p className="rounded-2xl bg-good-soft p-4 text-sm">
          <span className="font-bold">Goed: </span>
          {parts.map((part, i) => part + (i < parts.length - 1 ? text(puzzle.answerIds[i]) : "")).join("")}
        </p>
      )}
      {!checked && (
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <ChipButton
              key={c.id}
              disabled={chosen.includes(c.id) || chosen.length >= puzzle.answerIds.length}
              className={chosen.includes(c.id) ? "opacity-30" : ""}
              onClick={() => set([...chosen, c.id])}
            >
              {c.text}
            </ChipButton>
          ))}
        </div>
      )}
    </div>
  );
}
