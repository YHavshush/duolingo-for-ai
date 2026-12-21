import { describe, expect, it } from "vitest";
import { applyLessonResult, emptyProgress, isUnlocked, mergeProgress, visibleStreak } from "./progress";

describe("progress", () => {
  it("records a finished lesson", () => {
    const p = applyLessonResult(emptyProgress, 1, 60, "2026-12-21");
    expect(p).toEqual({ xp: 60, streak: 1, lastDay: "2026-12-21", completed: { 1: 60 } });
  });
  it("keeps best XP per level and adds total XP", () => {
    let p = applyLessonResult(emptyProgress, 1, 60, "2026-12-21");
    p = applyLessonResult(p, 1, 30, "2026-12-22");
    expect(p.completed[1]).toBe(60);
    expect(p.xp).toBe(90);
    expect(p.streak).toBe(2);
  });
  it("unlocks levels in order", () => {
    const p = applyLessonResult(emptyProgress, 1, 60, "2026-12-21");
    expect(isUnlocked(p, 2)).toBe(true);
    expect(isUnlocked(p, 3)).toBe(false);
  });
  it("shows the streak today and tomorrow, 0 after a missed day", () => {
    const p = applyLessonResult(emptyProgress, 1, 60, "2026-12-21");
    expect(visibleStreak(p, "2026-12-21")).toBe(1);
    expect(visibleStreak(p, "2026-12-22")).toBe(1);
    expect(visibleStreak(p, "2026-12-23")).toBe(0);
  });
  it("merges local and saved progress without losing levels", () => {
    const a = applyLessonResult(emptyProgress, 1, 60, "2026-12-21");
    const b = applyLessonResult(applyLessonResult(emptyProgress, 1, 40, "2026-12-20"), 2, 50, "2026-12-22");
    const m = mergeProgress(a, b);
    expect(m.completed).toEqual({ 1: 60, 2: 50 });
    expect(m.lastDay).toBe("2026-12-22");
  });
});
