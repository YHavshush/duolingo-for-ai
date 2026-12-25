import { describe, expect, it } from "vitest";
import { goalResults } from "@/components/labels";
import { levels } from "@/content/levels";
import { FOCUSES } from "./focus";
import { GOALS } from "./sync";
import { dayOf, plan, TOTALS } from "./plan";

describe("plan after the daily goal", () => {
  it("finishes all levels on the day the goal question promises", () => {
    expect(GOALS.map((goal) => dayOf(levels.length, goal))).toEqual([24, 12, 8]);
    for (const goal of GOALS) expect(goalResults[goal]).toBe(`Alle levels in ${dayOf(levels.length, goal)} dagen`);
  });

  it("counts what is really in the levels", () => {
    expect(TOTALS.levels).toBe(levels.length);
    expect(TOTALS.questions).toBe(levels.reduce((n, l) => n + l.puzzles.length, 0));
  });

  it.each(GOALS.flatMap((goal) => [...FOCUSES, null].map((focus) => [goal, focus] as const)))("%s minutes, %s: from today to the end", (goal, focus) => {
    const steps = plan(goal, focus);
    const days = steps.map((s) => s.day);
    expect(days[0]).toBe(1);
    expect(days.at(-1)).toBe(dayOf(levels.length, goal));
    expect(days).toEqual([...new Set(days)].sort((a, b) => a - b));
    expect(steps.length).toBeGreaterThanOrEqual(3);
    expect(steps.filter((s) => s.own).length).toBe(focus ? 1 : 0);
  });
});
