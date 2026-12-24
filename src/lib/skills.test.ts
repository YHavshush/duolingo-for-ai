import { describe, expect, it } from "vitest";
import { levels } from "@/content/levels";
import { emptyProgress } from "./progress";
import { LEVEL_SKILL, skillLevel, skillXp } from "./skills";

describe("skills", () => {
  it("gives every level a skill and has none left over", () => {
    expect(Object.keys(LEVEL_SKILL).sort()).toEqual(levels.map((l) => l.id).sort());
  });

  it("follows what the lessons teach", () => {
    const of = (ids: string[]) => new Set(ids.map((id) => LEVEL_SKILL[id]));
    expect(of(["1.1", "1.2", "1.3", "1.4", "1.5", "1.6"])).toEqual(new Set(["vragen"]));
    expect(of(["1.7"])).toEqual(new Set(["bijsturen"]));
    expect(of(["0.5", "0.6", "1.8", "1.9"])).toEqual(new Set(["checken"]));
    expect(of(["0.2", "0.7", "0.10"])).toEqual(new Set(["kiezen"]));
  });

  it("adds each finished level's XP to its skill", () => {
    const done = (xp: number) => ({ xp, bestAccuracy: 100, completedAt: "2026-12-23T12:00:00.000Z" });
    const progress = { ...emptyProgress, completed: { "1.2": done(60), "1.3": done(40), "1.7": done(50), "9.9": done(10) } };
    expect(skillXp(progress)).toEqual({ vragen: 100, bijsturen: 50, checken: 0, kiezen: 0 });
  });

  it.each([
    [0, 1, 0, 50, 0],
    [49, 1, 0, 50, 98],
    [50, 2, 50, 150, 0],
    [100, 2, 50, 150, 50],
    [500, 5, 500, null, 100],
    [900, 5, 500, null, 100],
  ])("turns %i XP into level %i", (xp, level, from, next, pct) => {
    expect(skillLevel(xp)).toEqual({ xp, level, from, next, pct });
  });
});
