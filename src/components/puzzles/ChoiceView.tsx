"use client";

import type { BetterPuzzle, CheckFirstPuzzle, Output, SteerPuzzle, Tool, TrueToSourcePuzzle } from "@/content/types";
import { shuffled } from "@/lib/game";
import { Rich } from "../ui";
import type { PuzzleViewProps } from "./types";

const TOOLS: Tool[] = ["ChatGPT", "Gemini", "Copilot", "Claude"];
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
        <p className="eyebrow">{puzzle.tool} maakte hiervan:</p>
      )}
      {options.map((o, i) => (
        <button
          key={o.id}
          type="button"
          className="opt"
          disabled={checked}
          aria-pressed={chosen === o.id}
          data-state={checked ? (o.id === puzzle.correctId ? "ok" : chosen === o.id ? "err" : undefined) : undefined}
          data-wrong={checked && chosen === o.id && o.id !== puzzle.correctId ? "" : undefined}
          onClick={() => onAnswer({ type: puzzle.type, choiceId: o.id })}
        >
          <em>{letter(i)}</em>
          <span>{o.text}</span>
        </button>
      ))}

      {checked && outputs && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg">{puzzle.type === "stuur-bij" ? "Wat er dan gebeurt" : "Wat de assistent teruggeeft"}</h2>
          {puzzle.type === "welke-is-beter" && puzzle.followUp && <Rich text={puzzle.followUp} />}
          {options.map((o, i) => {
            const output = outputs[o.id];
            if (!output) return null;
            // Examples without a fixed tool rotate the name, so no assistant is "the" one.
            const tool = output.tool ?? TOOLS[(seed + i) % TOOLS.length];
            return (
              <div key={o.id} className="quote">
                <p className="eyebrow">
                  {letter(i)} · {tool}
                </p>
                <Rich text={output.text} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
