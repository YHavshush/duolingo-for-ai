import { describe, expect, it } from "vitest";
import { levels } from "@/content/levels";
import {
  addPractice,
  ALL_DONE,
  goalProgress,
  pathStreak,
  practiceOn,
  resultMoments,
  streakChange,
  streakLine,
} from "./moments";
import { applyLessonResult, emptyProgress, type Progress } from "./progress";

const play = (p: Progress, id: string, day: string, xp = 30) =>
  applyLessonResult(p, id, { xp, accuracy: 80, finishedAt: `${day}T12:00:00.000Z` }, day);

const moments = (before: Progress, id: string, day: string, extra: Partial<Parameters<typeof resultMoments>[0]> = {}) =>
  resultMoments({ before, after: play(before, id, day), levelId: id, perfect: false, goal: null, today: null, day, ...extra });
const texts = (list: { text: string }[]) => list.map((m) => m.text);

describe("streak copy", () => {
  it("names day one of a new player", () => {
    expect(streakChange(emptyProgress, "2026-12-23")).toBe("first");
    expect(streakLine("first", 1)).toBe("Je eerste dag zit erop!");
    expect(texts(moments(emptyProgress, "0.1", "2026-12-23"))).toContain(
      "Je reeks begint. Kom morgen terug, dan staat hij op 2.",
    );
  });

  it("starts again after a missed day, without 'weer een dag erbij'", () => {
    const before = play(emptyProgress, "0.1", "2026-12-20");
    expect(streakChange(before, "2026-12-23")).toBe("restart");
    expect(streakLine("restart", 1)).toBe("Fijn dat je er weer bent. Dag 1 staat!");
    expect(moments(before, "0.2", "2026-12-23").some((m) => m.id === "streak")).toBe(false);
  });

  it("says nothing on a second lesson the same day", () => {
    const before = play(emptyProgress, "0.1", "2026-12-23");
    expect(streakChange(before, "2026-12-23")).toBe("same");
    expect(streakLine("same", 1)).toBeNull();
  });

  it.each([3, 7, 30])("celebrates %i days once", (n) => {
    const before = { ...play(emptyProgress, "0.1", "2026-12-22"), streak: n - 1 };
    expect(moments(before, "0.2", "2026-12-23").find((m) => m.id === "streak")?.text).toMatch(`${n} dagen op rij!`);
    const after = play(before, "0.2", "2026-12-23");
    expect(moments(after, "0.3", "2026-12-23").some((m) => m.id === "streak")).toBe(false);
  });

  it("describes the path: safe, about to continue, coming back", () => {
    const p = play(emptyProgress, "0.1", "2026-12-20");
    expect(pathStreak(emptyProgress, "2026-12-20")).toBeNull();
    expect(pathStreak(p, "2026-12-20")?.kind).toBe("safe");
    expect(pathStreak(p, "2026-12-21")?.text).toBe("Oefen vandaag en je reeks staat op 2.");
    expect(pathStreak(p, "2026-12-22")?.kind).toBe("comeback");
  });
});

describe("daily goal", () => {
  it("adds practice time, ignores long pauses and starts fresh each day", () => {
    let today = addPractice(null, "2026-12-23", 30_000);
    today = addPractice(today, "2026-12-23", 10 * 60_000);
    expect(today.seconds).toBe(90);
    expect(goalProgress(today, 5, "2026-12-23")).toEqual({ done: false, minutes: 1, pct: 20 });
    expect(goalProgress(today, 5, "2026-12-24")).toEqual({ done: false, minutes: 0, pct: 0 });
    expect(practiceOn(today, "2026-12-24").goalShown).toBe(false);
  });

  it("celebrates the goal once a day", () => {
    const today = { day: "2026-12-23", seconds: 300, goalShown: false };
    const before = play(emptyProgress, "0.1", "2026-12-23");
    const goal = "Dagdoel gehaald: 5 minuten. Meer mag, hoeft niet.";
    expect(texts(moments(before, "0.2", "2026-12-23", { goal: 5, today }))).toContain(goal);
    // Minutes are counted per device, so with an account the line says which.
    expect(texts(moments(before, "0.2", "2026-12-23", { goal: 5, today, thisDeviceOnly: true }))).toContain(
      "Dagdoel gehaald: 5 minuten op dit apparaat. Meer mag, hoeft niet.",
    );
    expect(texts(moments(before, "0.2", "2026-12-23", { goal: 5, today: { ...today, goalShown: true } }))).not.toContain(goal);
    expect(texts(moments(before, "0.2", "2026-12-23", { goal: 10, today })).join(" ")).not.toContain("Dagdoel");
  });
});

describe("result moments", () => {
  const day = "2026-12-23";

  it("marks the first level and a perfect lesson", () => {
    const list = texts(moments(emptyProgress, "0.1", day, { perfect: true }));
    expect(list).toContain("Je eerste level! Je weet nu wat een AI-assistent is.");
    expect(list).toContain("Foutloos! Daarvoor kreeg je 20 XP extra.");
  });

  it("reports a skill level-up", () => {
    const before = play(emptyProgress, "1.1", day, 30);
    expect(texts(moments(before, "1.2", day))).toContain("Vaardigheid “Slim vragen stellen” is nu niveau 2. Je prompts worden scherper.");
  });

  it("closes a section and the whole beta once", () => {
    let p = emptyProgress;
    for (const l of levels.slice(0, -1)) p = play(p, l.id, day);
    const last = levels[levels.length - 1].id;
    const list = texts(moments(p, last, day));
    expect(list).toContain("Sectie 1 klaar! Je kunt nu goed vragen, bijsturen en checken.");
    expect(list).toContain(ALL_DONE);
    expect(list.join(" ")).not.toContain("Sectie 2");
    const again = texts(moments(play(p, last, day), last, day));
    expect(again).not.toContain(ALL_DONE);
    expect(again.join(" ")).not.toContain("klaar!");
  });
});
