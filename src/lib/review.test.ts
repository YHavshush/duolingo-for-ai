import { describe, expect, it } from "vitest";
import { levels } from "@/content/levels";
import { applyReviewResult, emptyProgress } from "./progress";
import { addMissed, finishReview, reviewSlots, type ReviewItem } from "./review";

const ids = (items: ReviewItem[], day: string) => reviewSlots(items, day).map((s) => s.id);
const [first, second] = levels;
const six = [...first.puzzles, ...second.puzzles].slice(0, 6).map((p) => p.id);

describe("missed questions", () => {
  it("come back the next day, not the same day", () => {
    const items = addMissed([], ["0.1-p1"], "2026-12-31");
    expect(items).toEqual([{ id: "0.1-p1", due: "2027-01-01" }]);
    expect(ids(items, "2026-12-31")).toEqual([]);
    expect(ids(items, "2027-01-01")[0]).toBe("0.1-p1");
    expect(ids(items, "2027-01-20")[0]).toBe("0.1-p1");
  });

  it("are planned once, and wait again when missed again", () => {
    const items = addMissed([{ id: "0.1-p1", due: "2026-12-24" }], ["0.1-p1", "0.1-p1"], "2026-12-24");
    expect(items).toEqual([{ id: "0.1-p1", due: "2026-12-25" }]);
  });
});

describe("the review", () => {
  it("has at most five questions, the longest waiting first; the rest stays", () => {
    const items = six.map((id, i) => ({ id, due: `2026-12-${20 - i}` }));
    const asked = ids(items, "2026-12-24");
    expect(asked).toEqual([...six].reverse().slice(0, 5));
    expect(finishReview(items, asked, [], "2026-12-24")).toEqual([items[0]]);
  });

  it("is filled up to three from the same level, without a question missed today", () => {
    const [a, b, ...others] = first.puzzles.map((p) => p.id);
    const items = [{ id: a, due: "2026-12-24" }, { id: b, due: "2026-12-25" }];
    expect(ids(items, "2026-12-24")).toEqual([a, ...others.slice(0, 2)]);
  });

  it("is filled up from the level before when the rest of the level was missed today", () => {
    const [a, ...rest] = second.puzzles.map((p) => p.id);
    const items = [{ id: a, due: "2026-12-24" }, ...rest.map((id) => ({ id, due: "2026-12-25" }))];
    expect(ids(items, "2026-12-24")).toEqual([a, ...first.puzzles.slice(0, 2).map((p) => p.id)]);
  });

  it("skips questions that no longer exist", () => {
    expect(ids([{ id: "9.9-p1", due: "2026-12-24" }], "2026-12-24")).toEqual([]);
  });

  it("drops what was right and brings back what was missed, a filler too", () => {
    const items = [{ id: "0.1-p1", due: "2026-12-24" }];
    const asked = ids(items, "2026-12-24");
    expect(finishReview(items, asked, [], "2026-12-24")).toEqual([]);
    expect(finishReview(items, asked, [asked[1]], "2026-12-24")).toEqual([{ id: asked[1], due: "2026-12-25" }]);
    expect(finishReview(items, asked, [asked[0]], "2026-12-24")).toEqual([{ id: asked[0], due: "2026-12-25" }]);
  });

  it("keeps the streak going and adds XP, without finishing a level", () => {
    const before = { ...emptyProgress, xp: 50, streak: 2, lastDay: "2026-12-23" };
    expect(applyReviewResult(before, 30, "2026-12-24")).toEqual({ xp: 80, streak: 3, lastDay: "2026-12-24", completed: {} });
  });
});
