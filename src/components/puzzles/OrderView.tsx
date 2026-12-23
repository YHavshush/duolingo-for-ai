"use client";

import { useMemo } from "react";
import type { Answer, OrderPrompt } from "@/content/legacy/types";
import { shuffled } from "@/lib/game";
import { ChipButton } from "../ui";

export function OrderView({
  puzzle,
  answer,
  checked,
  correct,
  onAnswer,
  seed,
}: {
  puzzle: OrderPrompt;
  answer: Answer | null;
  checked: boolean;
  correct: boolean;
  onAnswer: (a: Answer | null) => void;
  seed: number;
}) {
  const pool = useMemo(() => {
    let s = shuffled(puzzle.blocks, seed);
    // Never start in the solved order.
    if (s.every((b, i) => b.id === puzzle.blocks[i].id)) s = [...s.slice(1), s[0]];
    return s;
  }, [puzzle.blocks, seed]);
  const placed = answer?.kind === "order" ? answer.orderedIds : [];
  const byId = Object.fromEntries(puzzle.blocks.map((b) => [b.id, b]));

  const set = (ids: string[]) =>
    onAnswer(ids.length ? { kind: "order", orderedIds: ids } : null);

  return (
    <div className="flex flex-col gap-5">
      <ol className="flex min-h-40 flex-col gap-2 rounded-2xl border-2 border-dashed border-line p-3">
        {placed.length === 0 && <li className="p-2 text-ink-2">Tik de blokken in de goede volgorde.</li>}
        {placed.map((id, i) => (
          <li key={id}>
            <ChipButton
              disabled={checked}
              className="w-full"
              state={checked ? (correct ? "good" : "bad") : undefined}
              onClick={() => set(placed.filter((p) => p !== id))}
            >
              <span className="mr-2 font-display font-extrabold text-accent">{i + 1}</span>
              {byId[id].text}
            </ChipButton>
          </li>
        ))}
      </ol>
      {checked && !correct && (
        <div className="rounded-2xl bg-good-soft p-4 text-sm">
          <p className="mb-2 font-bold">Goede volgorde:</p>
          <ol className="list-decimal space-y-1 pl-5">
            {puzzle.blocks.map((b) => (
              <li key={b.id}>{b.text}</li>
            ))}
          </ol>
        </div>
      )}
      {!checked && (
        <div className="flex flex-col gap-2">
          {pool
            .filter((b) => !placed.includes(b.id))
            .map((b) => (
              <ChipButton key={b.id} onClick={() => set([...placed, b.id])}>
                {b.text}
              </ChipButton>
            ))}
        </div>
      )}
    </div>
  );
}
