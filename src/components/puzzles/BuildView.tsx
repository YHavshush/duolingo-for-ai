"use client";

import { useState } from "react";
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
  const filled = picks.every(Boolean);
  const strong = puzzle.gaps.filter((g, i) => isStrongPick(g, picks[i])).length;

  function show(i: number) {
    setOpen(i);
    setOwn(null);
  }

  function fill(pick: GapPick) {
    const next = picks.map((p, i) => (i === open ? pick : p));
    onAnswer({ type: "bouw", picks: next });
    const empty = next.indexOf(null);
    // A weak choice stays open, so it can be swapped at once.
    if (empty >= 0 && isStrongPick(gap, pick)) show(empty);
    else setOwn(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="card whitespace-pre-line leading-loose">
        {text.map((part, i) => {
          // The punctuation right after a gap stays on the gap's line.
          const lead = i > 0 ? (/^[.,:;!?]+/.exec(part)?.[0] ?? "") : "";
          const next = /^[.,:;!?]+/.exec(text[i + 1] ?? "")?.[0] ?? "";
          return (
            <span key={i}>
              {part.slice(lead.length)}
              {i < puzzle.gaps.length && (
                <span className="whitespace-nowrap">
                  <button
                    type="button"
                    className={`gap part-${puzzle.gaps[i].part} ${!checked && open === i ? "gap-open" : ""}`}
                    disabled={checked}
                    aria-label={
                      grades ? undefined : `${gapLabels[puzzle.gaps[i].part]}: ${picks[i] ? pickText(puzzle.gaps[i], picks[i]) : "leeg"}`
                    }
                    onClick={() => show(i)}
                  >
                    {grades && (
                      <>
                        <Mark ok={grades[i]} />{" "}
                      </>
                    )}
                    {picks[i] ? pickText(puzzle.gaps[i], picks[i]) : gapLabels[puzzle.gaps[i].part]}
                  </button>
                  {next}
                </span>
              )}
            </span>
          );
        })}
      </p>

      <ul className="flex flex-col gap-2">
        {puzzle.gaps.map((g, i) => {
          const good = isStrongPick(g, picks[i]);
          return (
            <li key={i} className={`part-${g.part} grid grid-cols-[5.5rem_1fr_4rem] items-center gap-2 text-sm font-extrabold`}>
              <span>{gapLabels[g.part]}</span>
              <span className="partbar" aria-hidden="true">
                <i style={{ width: good ? "100%" : picks[i] ? "18%" : "0%" }} />
              </span>
              <span className={good ? "text-success-ink" : "text-ink-muted"}>
                {good ? "Sterk" : picks[i] ? "Vaag" : ""}
              </span>
            </li>
          );
        })}
      </ul>

      {!checked && (
        <div key={open} className="rise flex flex-col gap-3" role="group" aria-label={`Kies: ${gapLabels[gap.part]}`}>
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

      {filled && (
        <p className="quote font-extrabold" role="status">
          {strong} van {puzzle.gaps.length} onderdelen sterk
        </p>
      )}
    </div>
  );
}
