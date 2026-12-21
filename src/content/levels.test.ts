import { describe, expect, it } from "vitest";
import { levels } from "./levels";

describe("level content", () => {
  it("has 10 levels with ids 1..10 in order", () => {
    expect(levels.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  for (const level of levels) {
    for (const [i, step] of level.steps.entries()) {
      const where = `level ${level.id} step ${i}`;
      it(`${where} is internally consistent`, () => {
        switch (step.kind) {
          case "pick-better":
            expect(step.options.map((o) => o.id), where).toContain(step.correctId);
            for (const o of step.options) expect(step.outputs[o.id], where).toBeTruthy();
            break;
          case "spot-flaw":
            expect(step.options.map((o) => o.id), where).toContain(step.correctId);
            break;
          case "order":
            expect(step.blocks.length, where).toBeGreaterThanOrEqual(3);
            break;
          case "fill": {
            const blanks = step.template.split("___").length - 1;
            expect(step.answerIds.length, where).toBe(blanks);
            for (const id of step.answerIds) expect(step.chips.map((c) => c.id), where).toContain(id);
            break;
          }
        }
      });
    }
  }
});
