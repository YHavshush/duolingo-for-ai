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

/** `own` marks the step the player asked for in the start questions. */
export type PlanStep = { day: number; text: string; own?: boolean };

const nthOf = (id: string) => levels.findIndex((level) => level.id === id) + 1;

const FOCUS_STEP: Record<Exclude<Focus, "snappen">, string> = {
  mail: "Je geeft AI mee wat nodig is voor een goed bericht",
  samenvatten: "Je legt een samenvatting naast de bron",
  overzicht: "Je maakt en checkt een overzicht van je week",
};

export function plan(goal: Goal, focus: Focus | null): PlanStep[] {
  const own = focus && focus !== "snappen" ? focus : null;
  const steps: (Omit<PlanStep, "day"> & { nth: number })[] = [
    { nth: 1, text: "Je snapt wat AI is", own: focus === "snappen" },
    { nth: nthOf("0.check"), text: "Je kiest de juiste AI en weet wat je controleert" },
    own ? { nth: nthOf(FOCUS_LEVEL[own]), text: FOCUS_STEP[own], own: true } : { nth: nthOf("1.7"), text: "Je praat door tot het antwoord goed is" },
    { nth: levels.length, text: "Je stuurt AI als een pro en prikt door fouten heen" },
  ].sort((a, b) => a.nth - b.nth);
  const out: PlanStep[] = [];
  for (const { nth, ...step } of steps) {
    // The first level starts right now, also when it takes a little longer than the goal.
    const day = nth === 1 ? 1 : dayOf(nth, goal);
    const last = out.at(-1);
    // Two things on one day share a line, so no day is listed twice.
    if (last?.day === day) out[out.length - 1] = { day, text: `${last.text} en stuurt AI als een pro`, own: last.own };
    else out.push({ ...step, day });
  }
  return out;
}
