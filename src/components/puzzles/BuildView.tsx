"use client";

import { useEffect, useRef, useState } from "react";
import type { BuildPuzzle } from "@/content/types";
import { gradeItems, isStrongPick, pickText, shuffled, type GapPick } from "@/lib/game";
import { gapLabels } from "../partLabels";
import { Mark } from "../ui";
import type { PuzzleViewProps } from "./types";

/** bouw: fill the coloured gaps of a prompt one by one; a bar per part shows how strong each one is. */
export function BuildView({ puzzle, answer, checked, onAnswer, seed }: PuzzleViewProps<BuildPuzzle>) {
  const picks: (GapPick | null)[] = puzzle.gaps.map((_, i) => (answer && "picks" in answer ? answer.picks[i] : null));
  const [open, setOpen] = useState(0);
  const [own, setOwn] = useState<string | null>(null);
  const grades = checked && answer ? gradeItems(puzzle, answer) : null;
  const text = puzzle.template.split("___");
  const gap = puzzle.gaps[open];
  const step = useRef<HTMLDivElement>(null);
  const strong = puzzle.gaps.filter((g, i) => isStrongPick(g, picks[i])).length;

  // On a phone the next step's options sit below the fold.
  useEffect(() => {
    if (open > 0) step.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  function show(i: number) {
    setOpen(i);
    setOwn(null);
  }

  function fill(pick: GapPick) {
    const next = picks.map((p, i) => (i === open ? pick : p));
    onAnswer({ type: "bouw", picks: next });
    const empty = next.indexOf(null);
    if (empty >= 0) show(empty);
    else setOwn(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="card whitespace-pre-line leading-loose" data-wrong={grades && strong < puzzle.gaps.length ? "" : undefined}>
        {text.map((part, i) => (
          <span key={i}>
            {part}
            {i < puzzle.gaps.length && (
              // A span, not a button: a long choice must wrap with the sentence around it.
              <span
                role="button"
                tabIndex={checked ? -1 : 0}
                aria-disabled={checked || undefined}
                className={`gap part-${puzzle.gaps[i].part} ${picks[i] ? "gap-filled" : ""} ${!checked && open === i ? "gap-open" : ""}`}
                aria-label={
                  grades ? undefined : `${gapLabels[puzzle.gaps[i].part]}: ${picks[i] ? pickText(puzzle.gaps[i], picks[i]) : "leeg"}`
                }
                onClick={() => !checked && show(i)}
                onKeyDown={(e) => {
                  if (checked || (e.key !== "Enter" && e.key !== " ")) return;
                  e.preventDefault();
                  show(i);
                }}
              >
                {grades && (
                  <>
                    <Mark ok={grades[i]} />{" "}
                  </>
                )}
                {picks[i] ? pickText(puzzle.gaps[i], picks[i]) : gapLabels[puzzle.gaps[i].part]}
              </span>
            )}
          </span>
        ))}
      </p>

      {/* While building the bars only say what is filled in; strength shows after "Controleer". */}
      <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${puzzle.gaps.length}, 1fr)` }}>
        {puzzle.gaps.map((g, i) => {
          const good = isStrongPick(g, picks[i]);
          return (
            <li key={i} className={`part-${g.part} flex flex-col gap-1 text-center text-xs font-extrabold`}>
              <span className="partbar" aria-hidden="true">
                <i style={{ width: !picks[i] ? "0%" : grades && !good ? "18%" : "100%" }} />
              </span>
              <span>
                {gapLabels[g.part]}
                {grades && <span className={good ? "text-success-ink" : "text-error-ink"}>: {good ? "Sterk" : "Vaag"}</span>}
              </span>
            </li>
          );
        })}
      </ul>

      {!checked && (
        <div ref={step} key={open} className="rise flex scroll-mb-28 flex-col gap-3" role="group" aria-label={`Kies: ${gapLabels[gap.part]}`}>
          <p className="eyebrow">
            Stap {open + 1} van {puzzle.gaps.length}: {gapLabels[gap.part]}
          </p>
          {shuffled(gap.options, seed + open).map((o) => {
            const pick = picks[open];
            return (
              <button
                key={o.id}
                type="button"
                className="opt"
                aria-pressed={!!pick && "optionId" in pick && pick.optionId === o.id}
                onClick={() => fill({ optionId: o.id })}
              >
                {o.text}
              </button>
            );
          })}
          {own === null ? (
            <button type="button" className="textlink" onClick={() => setOwn("")}>
              Of typ het zelf
            </button>
          ) : (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (own.trim()) fill({ text: own });
              }}
            >
              <label className="field">
                Jouw woorden
                <input
                  className="input"
                  autoFocus
                  maxLength={200}
                  value={own}
                  onChange={(e) => setOwn(e.target.value)}
                />
              </label>
              <button type="submit" className="btn btn-sec" disabled={!own.trim()}>
                Zet erin
              </button>
            </form>
          )}
        </div>
      )}

      {grades && (
        <p className="quote font-extrabold" role="status">
          {strong} van {puzzle.gaps.length} onderdelen sterk
        </p>
      )}
    </div>
  );
}
