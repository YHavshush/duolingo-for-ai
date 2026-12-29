/** What a daily goal gets you and by when, for the screen after the start questions. */
import { levels } from "@/content/levels";
import { FOCUS_LEVEL, type Focus } from "./focus";
import type { Goal } from "./sync";

/** All levels together, an estimate (docs/learning-check.md). Not measured yet. */
const TOTAL_MINUTES = 120;

export const TOTALS = {
  levels: levels.length,
  questions: levels.reduce((n, level) => n + level.puzzles.length, 0),
};

/** The day on which the nth level of the path is finished, doing the goal every day. */
export const dayOf = (nth: number, goal: Goal) => Math.ceil((nth * TOTAL_MINUTES) / (levels.length * goal));

/** `own` marks the step the player asked for in the start questions; `merged` when it shares the last day. */
export type PlanStep = { day: number; text: string; own?: boolean; merged?: boolean };

const nthOf = (id: string) => levels.findIndex((level) => level.id === id) + 1;

const FOCUS_STEP: Record<Exclude<Focus, "snappen">, string> = {
  mail: "Je schrijft betere mails en berichten",
  samenvatten: "Je laat AI teksten samenvatten",
  overzicht: "Je zet met AI je week op een rij",
};

export function plan(goal: Goal, focus: Focus | null): PlanStep[] {
  const own = focus && focus !== "snappen" ? focus : null;
  const steps: (Omit<PlanStep, "day"> & { nth: number })[] = [
    { nth: 1, text: "Je snapt wat AI is", own: focus === "snappen" },
    { nth: nthOf("0.check"), text: "Je kiest de juiste AI en weet wat je moet nachecken" },
    own ? { nth: nthOf(FOCUS_LEVEL[own]), text: FOCUS_STEP[own], own: true } : { nth: nthOf("1.7"), text: "Je vraagt door tot het antwoord goed is" },
    { nth: levels.length, text: "Je stuurt AI als een pro en haalt de fouten eruit" },
  ].sort((a, b) => a.nth - b.nth);
  const out: PlanStep[] = [];
  for (const { nth, ...step } of steps) {
    // The first level starts right now, also when it takes a little longer than the goal.
    const day = nth === 1 ? 1 : dayOf(nth, goal);
    const last = out.at(-1);
    // One day, one line: the later step is the bigger promise, the goal stays marked under it.
    if (last?.day === day) out[out.length - 1] = { day, text: step.text, own: last.own, merged: last.own };
    else out.push({ ...step, day });
  }
  return out;
}
