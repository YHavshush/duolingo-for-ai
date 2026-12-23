import { describe, expect, it } from "vitest";
import {
  applyLessonResult,
  canPlay,
  currentLevelId,
  emptyProgress,
  lastSevenDays,
  levelStats,
  isUnlocked,
  mergeProgress,
  visibleStreak,
  type Progress,
} from "./progress";

const play = (p: Progress, id: string, xp: number, day: string, accuracy = 100) =>
  applyLessonResult(p, id, { xp, accuracy, finishedAt: `${day}T12:00:00.000Z` }, day);

const xpPerLevel = (p: Progress) => Object.fromEntries(Object.entries(p.completed).map(([id, r]) => [id, r.xp]));

describe("progress", () => {
  it("records a finished lesson", () => {
    const p = play(emptyProgress, "0.1", 60, "2026-12-21");
    expect(p).toEqual({
      xp: 60,
      streak: 1,
      lastDay: "2026-12-21",
      completed: { "0.1": { xp: 60, bestAccuracy: 100, completedAt: "2026-12-21T12:00:00.000Z" } },
    });
  });
  it("keeps best XP and accuracy per level and adds total XP", () => {
    let p = play(emptyProgress, "0.1", 60, "2026-12-21", 100);
    p = play(p, "0.1", 30, "2026-12-22", 50);
    expect(p.completed["0.1"]).toEqual({ xp: 60, bestAccuracy: 100, completedAt: "2026-12-21T12:00:00.000Z" });
    expect(p.xp).toBe(90);
    expect(p.streak).toBe(2);
  });
  it("unlocks levels in path order, across checks and sections", () => {
    const p = play(emptyProgress, "0.1", 60, "2026-12-21");
    expect(isUnlocked(p, "0.2")).toBe(true);
    expect(isUnlocked(p, "0.3")).toBe(false);
    expect(isUnlocked(p, "9.9")).toBe(false);
    expect(isUnlocked(play(p, "0.10", 40, "2026-12-21"), "0.check")).toBe(true);
    expect(isUnlocked(play(p, "0.check", 40, "2026-12-21"), "1.1")).toBe(true);
    expect(currentLevelId(p)).toBe("0.2");
    expect(currentLevelId(emptyProgress)).toBe("0.1");
  });
  it("shows the streak today and tomorrow, 0 after a missed day", () => {
    const p = play(emptyProgress, "0.1", 60, "2026-12-21");
    expect(visibleStreak(p, "2026-12-21")).toBe(1);
    expect(visibleStreak(p, "2026-12-22")).toBe(1);
    expect(visibleStreak(p, "2026-12-23")).toBe(0);
  });
});

describe("canPlay", () => {
  const after01 = play(emptyProgress, "0.1", 180, "2026-12-23");

  it("gives a guest level 0.1 only", () => {
    expect(canPlay(emptyProgress, "0.1", true)).toBe(true);
    expect(isUnlocked(after01, "0.2")).toBe(true);
    expect(canPlay(after01, "0.2", true)).toBe(false);
  });
  it("opens 0.2 for a signed-in player who finished 0.1, also when played as a guest", () => {
    expect(canPlay(emptyProgress, "0.2", false)).toBe(false);
    expect(canPlay(after01, "0.2", false)).toBe(true);
    expect(canPlay(mergeProgress(emptyProgress, after01), "0.2", false)).toBe(true);
    expect(canPlay(after01, "0.3", false)).toBe(false);
  });
  it("opens the next section once its check is done", () => {
    const lastLevel = play(emptyProgress, "0.10", 40, "2026-12-23");
    expect(canPlay(lastLevel, "0.check", false)).toBe(true);
    expect(canPlay(lastLevel, "1.1", false)).toBe(false);
    expect(canPlay(play(lastLevel, "0.check", 40, "2026-12-23"), "1.1", false)).toBe(true);
  });
});

describe("mergeProgress", () => {
  it("merges local and saved progress without losing levels", () => {
    const a = play(emptyProgress, "0.1", 60, "2026-12-21");
    const b = play(play(emptyProgress, "0.1", 40, "2026-12-20"), "0.2", 50, "2026-12-22");
    const m = mergeProgress(a, b);
    expect(xpPerLevel(m)).toEqual({ "0.1": 60, "0.2": 50 });
    expect(m.lastDay).toBe("2026-12-22");
    expect(m.completed["0.1"].completedAt).toBe("2026-12-20T12:00:00.000Z");
  });
  it("gives a new account exactly what the guest earned", () => {
    const guest = play(emptyProgress, "0.1", 60, "2026-12-21");
    expect(mergeProgress(emptyProgress, guest)).toEqual(guest);
  });
  it("adds guest levels on top of an existing account, only once", () => {
    const saved = play(play(emptyProgress, "0.1", 60, "2026-12-19"), "0.2", 50, "2026-12-20");
    const guest = play(emptyProgress, "0.3", 40, "2026-12-21");
    const once = mergeProgress(saved, guest);
    expect(once.xp).toBe(150);
    expect(mergeProgress(once, guest)).toEqual(once);
    expect(mergeProgress(once, once)).toEqual(once);
  });
  it("keeps the longer streak when both played on the same day", () => {
    const saved = { ...play(emptyProgress, "0.1", 60, "2026-12-21"), streak: 5 };
    const guest = play(emptyProgress, "0.1", 60, "2026-12-21");
    expect(mergeProgress(saved, guest).streak).toBe(5);
    expect(mergeProgress(guest, saved).streak).toBe(5);
  });
});

describe("account statistics", () => {
  const finished = (levelId: string, accuracy: number, day: number) =>
    [levelId, { xp: 10, bestAccuracy: accuracy, completedAt: new Date(2026, 11, day, 12).toISOString() }] as const;

  it("marks the streak days and the days a level was first finished", () => {
    const p = { xp: 0, streak: 2, lastDay: "2026-12-23", completed: Object.fromEntries([finished("0.1", 100, 18)]) };
    expect(lastSevenDays(p, "2026-12-23").map((d) => (d.done ? 1 : 0))).toEqual([0, 1, 0, 0, 0, 1, 1]);
  });
  it("averages the best score over finished levels", () => {
    const completed = Object.fromEntries([finished("0.1", 100, 1), finished("0.2", 75, 2)]);
    expect(levelStats({ ...emptyProgress, completed })).toEqual({ done: 2, accuracy: 88 });
    expect(levelStats(emptyProgress)).toEqual({ done: 0, accuracy: null });
  });
});
