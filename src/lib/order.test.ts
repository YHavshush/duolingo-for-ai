import { describe, expect, it } from "vitest";
import { keptTogether } from "./game";
import { listedMoments, type Moment } from "./moments";

const items = (ids: string) => [...ids].map((id) => ({ id }));

describe("keptTogether", () => {
  it("moves the other options to the end and keeps the order within both groups", () => {
    expect(keptTogether(items("abcde"), ["d", "b"]).map((o) => o.id)).toEqual([..."bdace"]);
  });
});

describe("listedMoments", () => {
  const moments: Moment[] = [
    { id: "skill", text: "skill" },
    { id: "section", text: "section" },
    { id: "perfect", text: "perfect" },
  ];
  it("leaves the level-up to the skill card after a level", () => {
    expect(listedMoments(moments, false).map((m) => m.id)).toEqual(["section", "perfect"]);
  });
  it("leaves the section to the heading after a check", () => {
    expect(listedMoments(moments, true).map((m) => m.id)).toEqual(["skill", "perfect"]);
  });
});
