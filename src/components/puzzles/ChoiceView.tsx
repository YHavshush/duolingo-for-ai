"use client";

import type { BetterPuzzle, CheckFirstPuzzle, Output, SteerPuzzle, TrueToSourcePuzzle } from "@/content/types";
import { shuffled, splitRemark, toolFor } from "@/lib/game";
import { answerLines, capital } from "@/lib/text";
import { Rich } from "../ui";
import type { PuzzleViewProps } from "./types";

const LETTERS = "ABCDEFGH";

type Choice = BetterPuzzle | CheckFirstPuzzle | SteerPuzzle | TrueToSourcePuzzle;

/** One right option: welke-is-beter, wat-check-je-eerst, stuur-bij and klopt-dit. */
export function ChoiceView({ puzzle, answer, checked, onAnswer, seed }: PuzzleViewProps<Choice>) {
  const numbered = puzzle.type === "klopt-dit";
  // Numbered sentences read in order, and some explanations name option letters.
  const options = numbered || puzzle.keepOrder ? puzzle.options : shuffled(puzzle.options, seed);
  const chosen = answer && "choiceId" in answer ? answer.choiceId : null;
  const outputs: Record<string, Output> | undefined =
    puzzle.type === "welke-is-beter" ? puzzle.outputs : puzzle.type === "stuur-bij" ? puzzle.results : undefined;
  const letter = (i: number) => (numbered ? options[i].id : LETTERS[i]);

  return (
    <div className="flex flex-col gap-4">
      {puzzle.type === "klopt-dit" && puzzle.tool && (
        <p className="eyebrow mt-3">{puzzle.tool} maakte hiervan:</p>
      )}
      {checked && puzzle.type === "welke-is-beter" && puzzle.followUp && (
        <Rich text={`Later vraag je: "${puzzle.followUp}"`} />
      )}
      {/* The order stays the same after checking, so the letters still read A, B, C. */}
      {options.map((o, i) => {
        const output = checked ? outputs?.[o.id] : undefined;
        const { answer: said, remark } = splitRemark(output?.text ?? "");
        const right = o.id === puzzle.correctId;
        // What this option gives back stays with the option, so both are read together.
        const result = output && (
          <div className="flex flex-col gap-1" data-more={right ? "" : undefined}>
            <div className="quote output">
              <p className="eyebrow">
                {puzzle.type === "stuur-bij" ? "Dan gebeurt dit" : "Antwoord"} · {toolFor(puzzle)}
              </p>
              <Rich text={answerLines(capital(said))} />
            </div>
            {/* Outside the block: these are not the assistant's words. */}
            {remark && <p className="px-3.5 text-sm text-ink-muted">{capital(remark)}</p>}
          </div>
        );
        // After a mistake, an option that was neither picked nor right folds up:
        // on a small phone the mistake and the right answer then stay in view together.
        if (result && chosen !== puzzle.correctId && !right && chosen !== o.id) {
          return (
            <details key={o.id} className="group">
              <summary className="opt list-none !py-2 [&::-webkit-details-marker]:hidden">
                <em>{letter(i)}</em>
                <span className="mr-auto line-clamp-2 min-w-0 group-open:line-clamp-none">{o.text}</span>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="flex-none self-center text-ink-muted group-open:rotate-180" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="mt-2">{result}</div>
            </details>
          );
        }
        return (
          <div key={o.id} className="flex flex-col gap-2">
            <button
              type="button"
              className="opt"
              disabled={checked}
              aria-pressed={chosen === o.id}
              data-state={checked ? (right ? "ok" : chosen === o.id ? "err" : undefined) : undefined}
              data-right={checked && right ? "" : undefined}
              data-wrong={checked && chosen === o.id && !right ? "" : undefined}
              onClick={() => onAnswer({ type: puzzle.type, choiceId: o.id })}
            >
              <em>{letter(i)}</em>
              <span>
                {o.text}
                {/* In words: green on the sentence that is wrong reads as "this one is right". */}
                {checked && numbered && (right || chosen === o.id) && (
                  <span className="block text-sm font-extrabold">{!right ? "Deze zin klopt wel" : chosen === o.id ? "Goed gezien" : "Deze moest je hebben"}</span>
                )}
              </span>
            </button>
            {result}
          </div>
        );
      })}
    </div>
  );
}
