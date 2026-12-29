import { describe, expect, it } from "vitest";
import { levels } from "@/content/levels";
import { accuracyPct, dueCard, isFinished, recordAnswer, startRun } from "./game";

/** Plays a level the way the player does, with one wrong first answer on `wrong`. */
function playThrough(levelIndex: number, wrong: Set<string>) {
  const level = levels[levelIndex];
  let run = startRun(level);
  let seen = 0;
  const tried = new Set<string>();
  const missed = new Set<string>();
  const shown: string[] = [];
  while (!isFinished(run)) {
    if (dueCard(level, seen, tried.size)) {
      shown.push(`card ${seen}`);
      seen += 1;
      continue;
    }
    const id = run.queue[0];
    const ok = !wrong.has(id) || tried.has(id);
    tried.add(id);
    if (!ok) missed.add(id);
    shown.push(id);
    run = recordAnswer(run, ok);
  }
  return { level, run, shown, seen, missed };
}

describe("lesson flow", () => {
  it("shows every card once, at its place, in every level", () => {
    levels.forEach((_, i) => {
      const { level, seen, shown } = playThrough(i, new Set());
      expect(seen, level.id).toBe(level.cards.length);
      expect(shown, level.id).toHaveLength(level.cards.length + level.puzzles.length);
      expect(shown[0], level.id).toBe("card 0");
    });
  });
  it("asks a missed puzzle again after all the others, without repeating cards", () => {
    const first = levels[0].puzzles[0].id;
    const { level, run, shown, seen, missed } = playThrough(0, new Set([first]));
    expect(shown.at(-1)).toBe(first);
    expect(shown.filter((s) => s === first)).toHaveLength(2);
    expect(seen).toBe(level.cards.length);
    expect(run.mistakes).toBe(1);
    expect(accuracyPct(level.puzzles.length, missed.size)).toBe(75);
  });
  it("never asks a missed puzzle again right away, wherever the mistakes are", () => {
    for (const [i, level] of levels.entries()) {
      const ids = level.puzzles.map((p) => p.id);
      const cases = [...ids.map((id) => [id]), ids.slice(-2), ids];
      for (const wrong of cases) {
        const { shown, run } = playThrough(i, new Set(wrong));
        const twice = shown.filter((s, n) => n > 0 && s === shown[n - 1]);
        expect(twice, `${level.id}, wrong: ${wrong}`).toEqual([]);
        expect(run.correct, level.id).toBe(ids.length);
      }
    }
  });
  it("puts another puzzle in between each time the last one is missed", () => {
    let run = recordAnswer(recordAnswer({ queue: ["a", "b", "c"], done: [], correct: 0, mistakes: 0 }, true), true);
    run = recordAnswer(run, false);
    expect(run.queue).toEqual(["a", "c"]);
    // The repeat gives no extra points, and a different one comes next time.
    run = recordAnswer(run, true);
    expect(run.correct).toBe(2);
    run = recordAnswer(run, false);
    expect(run.queue).toEqual(["b", "c"]);
    run = recordAnswer(recordAnswer(run, true), true);
    expect(isFinished(run)).toBe(true);
    expect(run).toMatchObject({ correct: 3, mistakes: 2 });
  });
  it("asks a repeat that is missed again too, without losing points", () => {
    let run = recordAnswer({ queue: ["c"], done: ["a", "b"], correct: 2, mistakes: 0 }, false);
    run = recordAnswer(run, false);
    expect(run).toMatchObject({ queue: ["c", "a"], correct: 2 });
    run = recordAnswer(recordAnswer(run, true), true);
    expect(run).toEqual({ queue: [], done: ["b", "c", "a"], correct: 3, mistakes: 2 });
  });
  it("reports accuracy as whole percentages", () => {
    expect(accuracyPct(6, 0)).toBe(100);
    expect(accuracyPct(6, 1)).toBe(83);
    expect(accuracyPct(4, 4)).toBe(0);
  });
});
