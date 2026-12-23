"use client";

import type { Answer, PickBetter } from "@/content/legacy/types";
import { ChipButton } from "../ui";

export function PickBetterView({
  puzzle,
  answer,
  checked,
  onAnswer,
}: {
  puzzle: PickBetter;
  answer: Answer | null;
  checked: boolean;
  onAnswer: (a: Answer | null) => void;
}) {
  const chosen = answer?.kind === "pick-better" ? answer.chosenId : null;
  return (
    <div className="flex flex-col gap-3">
      {puzzle.options.map((o, i) => (
        <ChipButton
          key={o.id}
          disabled={checked}
          selected={chosen === o.id}
          state={checked ? (o.id === puzzle.correctId ? "good" : chosen === o.id ? "bad" : undefined) : undefined}
          onClick={() => onAnswer({ kind: "pick-better", chosenId: o.id })}
        >
          <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-2">Prompt {"AB"[i]}</span>
          {o.text}
        </ChipButton>
      ))}
      {checked && (
        <div className="mt-2 flex flex-col gap-3">
          <p className="text-sm font-bold uppercase tracking-wider text-ink-2">Wat de AI teruggeeft</p>
          {puzzle.options.map((o, i) => (
            <div
              key={o.id}
              className={`whitespace-pre-line rounded-2xl border p-4 text-sm leading-relaxed ${o.id === puzzle.correctId ? "border-good bg-good-soft" : "border-line bg-surface-2"}`}
            >
              <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-2">Antwoord op {"AB"[i]}</span>
              {puzzle.outputs[o.id]}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
