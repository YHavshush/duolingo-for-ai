import { describe, expect, it } from "vitest";
import { levels } from "./levels";
import { TASKS } from "./tasks";
import { PERSONAS } from "./types";

describe("Jouw beurt assignments", () => {
  it.each(levels.map((l) => l.id))("level %s has one sentence per persona", (id) => {
    for (const persona of PERSONAS) expect(TASKS[id][persona]).toMatch(/^[^.?!]+\.$/);
  });
});
