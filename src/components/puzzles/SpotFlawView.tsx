"use client";

import type { Answer, SpotFlaw } from "@/content/legacy/types";
import { ChipButton } from "../ui";

export function SpotFlawView({
  puzzle,
  answer,
  checked,
  onAnswer,
}: {
  puzzle: SpotFlaw;
  answer: Answer | null;
  checked: boolean;
  onAnswer: (a: Answer | null) => void;
}) {
  const chosen = answer?.kind === "spot-flaw" ? answer.chosenId : null;
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border-2 border-dashed border-line bg-surface-2 p-4 text-lg italic">“{puzzle.prompt}”</div>
      <div className="flex flex-col gap-3">
        {puzzle.options.map((o) => (
          <ChipButton
            key={o.id}
            disabled={checked}
            selected={chosen === o.id}
            state={checked ? (o.id === puzzle.correctId ? "good" : chosen === o.id ? "bad" : undefined) : undefined}
            onClick={() => onAnswer({ kind: "spot-flaw", chosenId: o.id })}
          >
            {o.text}
          </ChipButton>
        ))}
      </div>
    </div>
  );
}
