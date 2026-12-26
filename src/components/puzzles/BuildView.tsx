"use client";

import { useEffect, useRef, useState } from "react";
import type { BuildPuzzle } from "@/content/types";
import { gradeItems, isStrongPick, pickText, shuffled, type GapPick } from "@/lib/game";
import { beforeText, gapLabels } from "../partLabels";
import { Mark } from "../ui";
import type { PuzzleViewProps } from "./types";

/** bouw: fill the coloured gaps of a prompt one by one; a bar per part shows how strong each one is. */
export function BuildView({ puzzle, answer, checked, onAnswer, seed, tip }: PuzzleViewProps<BuildPuzzle>) {
  const picks: (GapPick | null)[] = puzzle.gaps.map((_, i) => (answer && "picks" in answer ? answer.picks[i] : null));
  const [open, setOpen] = useState(0);
  const [own, setOwn] = useState<string | null>(null);
  const grades = checked && answer ? gradeItems(puzzle, answer) : null;
  const text = puzzle.template.split("___");
  const gap = puzzle.gaps[open];
  const step = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  // Own words pass unless they are vague, but the app can't judge them, so it never calls them strong.
  const isOwn = (i: number) => {
    const pick = picks[i];
    return !!pick && "text" in pick && isStrongPick(puzzle.gaps[i], pick);
  };
  const strong = puzzle.gaps.filter((g, i) => isStrongPick(g, picks[i]) && !isOwn(i)).length;
  const ownCount = puzzle.gaps.filter((_, i) => isOwn(i)).length;

  // All options of the open step must be in view, also on a small phone. Not before the first
  // pick: the screen then starts at the question.
  const started = picks.some((p) => p !== null);
  useEffect(() => {
    if (open === 0 && !started) return;
    const frame = requestAnimationFrame(() => step.current?.scrollIntoView({ block: "nearest" }));
    return () => cancelAnimationFrame(frame);
  }, [open, started]);

  // The field and "Zet erin" both above the bottom bar, not only the field.
  const typing = own !== null;
  useEffect(() => {
    if (!typing) return;
    const frame = requestAnimationFrame(() => form.current?.scrollIntoView({ block: "nearest" }));
    return () => cancelAnimationFrame(frame);
  }, [typing]);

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
    <div className="flex flex-col gap-4 snug:gap-2">
      <p className="card build whitespace-pre-line" data-wrong={grades && strong + ownCount < puzzle.gaps.length ? "" : undefined}>
        {text.map((part, i) => (
          <span key={i}>
            {part}
            {i < puzzle.gaps.length && (
              // A span, not a button: a long choice must wrap with the sentence around it.
              <span
                role="button"
                tabIndex={checked ? -1 : 0}
                aria-disabled={checked || undefined}
                className={`gap part-${puzzle.gaps[i].part} ${picks[i] ? "gap-filled" : ""} ${!checked && open === i ? "gap-open" : ""} ${grades ? (!grades[i] ? "gap-wrong" : isOwn(i) ? "gap-own" : "gap-right") : ""}`}
                aria-label={
                  grades ? undefined : `${beforeText(gapLabels[puzzle.gaps[i].part])} ${picks[i] ? pickText(puzzle.gaps[i], picks[i]) : "leeg"}`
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
                    {/* Own words pass, but the app can't judge them: a pencil, never a tick. */}
                    {isOwn(i) ? <span aria-hidden="true">✎</span> : <Mark ok={grades[i]} />}{" "}
                  </>
                )}
                {picks[i] ? pickText(puzzle.gaps[i], picks[i]) : gapLabels[puzzle.gaps[i].part]}
              </span>
            )}
          </span>
        ))}
      </p>

      {/* Strength shows after "Controleer"; while building, the step below says where you are. */}
      {grades && (
        <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${puzzle.gaps.length}, 1fr)` }}>
          {puzzle.gaps.map((g, i) => {
            const good = isStrongPick(g, picks[i]);
            return (
              <li key={i} className={`part-${g.part} flex flex-col gap-1 text-center text-sm leading-tight font-extrabold`}>
                <span className="partbar" aria-hidden="true">
                  <i style={{ width: isOwn(i) ? "50%" : good ? "100%" : "18%" }} />
                </span>
                <span>{gapLabels[g.part]}</span>
                {/* At the bottom: the verdicts line up, also under a label of two lines. */}
                <span className={isOwn(i) ? "mt-auto text-ink-muted" : good ? "mt-auto text-success-ink" : "mt-auto text-error-ink"}>
                  {isOwn(i) ? "Eigen" : good ? "Sterk" : "Vaag"}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {!checked && (
        <div ref={step} key={open} className="rise flex scroll-mb-28 flex-col gap-3 snug:gap-2" role="group" aria-label={`Kies: ${gapLabels[gap.part]}`}>
          <p className="eyebrow snug:-my-1">
            Stap {open + 1} van {puzzle.gaps.length}: {gapLabels[gap.part]}
          </p>
          {/* From the second step on: there it helps, and the first choice stays on a phone screen. */}
          {tip && open > 0 && <p className="text-ink-muted">Tip: {tip}</p>}
          {shuffled(gap.options, seed + open).map((o) => {
            const pick = picks[open];
            return (
              <button
                key={o.id}
                type="button"
                className="opt opt-step"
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
              ref={form}
              className="flex scroll-mb-36 flex-col gap-2"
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
        <div className="quote flex flex-col gap-1" role="status" data-right="">
          <p className="font-extrabold">
            {strong} van {puzzle.gaps.length} onderdelen sterk
            {ownCount > 0 && `, ${ownCount} in je eigen woorden`}
          </p>
          {/* The words themselves: by now the prompt above is often out of view. */}
          {puzzle.gaps.map((g, i) => {
            const pick = picks[i];
            return !pick || !isOwn(i) ? null : (
              <p key={i} className="text-sm">
                <strong>Jouw woorden ({gapLabels[g.part]}):</strong> “{pickText(g, pick)}”
              </p>
            );
          })}
          {ownCount > 0 && <p className="text-sm">Zouden die genoeg zijn voor iemand die niets weet?</p>}
        </div>
      )}
    </div>
  );
}
