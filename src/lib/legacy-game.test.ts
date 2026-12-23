import { describe, expect, it } from "vitest";
import { checkAnswer, isComplete } from "./legacy-game";
import type { FillBlank, OrderPrompt, PickBetter, SpotFlaw } from "@/content/legacy/types";

const pick: PickBetter = {
  kind: "pick-better",
  question: "q",
  options: [
    { id: "a", text: "A" },
    { id: "b", text: "B" },
  ],
  correctId: "b",
  outputs: { a: "", b: "" },
  why: "",
};
const order: OrderPrompt = {
  kind: "order",
  question: "q",
  blocks: [
    { id: "1", text: "x" },
    { id: "2", text: "y" },
    { id: "3", text: "z" },
  ],
  why: "",
};
const fill: FillBlank = {
  kind: "fill",
  question: "q",
  template: "a ___ b ___",
  chips: [
    { id: "c1", text: "" },
    { id: "c2", text: "" },
    { id: "c3", text: "" },
  ],
  answerIds: ["c1", "c3"],
  why: "",
};
const flaw: SpotFlaw = {
  kind: "spot-flaw",
  question: "q",
  prompt: "p",
  options: [
    { id: "x", text: "" },
    { id: "y", text: "" },
  ],
  correctId: "y",
  why: "",
};

describe("checkAnswer", () => {
  it("grades pick-better", () => {
    expect(checkAnswer(pick, { kind: "pick-better", chosenId: "b" })).toBe(true);
    expect(checkAnswer(pick, { kind: "pick-better", chosenId: "a" })).toBe(false);
  });
  it("grades order by exact sequence", () => {
    expect(checkAnswer(order, { kind: "order", orderedIds: ["1", "2", "3"] })).toBe(true);
    expect(checkAnswer(order, { kind: "order", orderedIds: ["2", "1", "3"] })).toBe(false);
    expect(checkAnswer(order, { kind: "order", orderedIds: ["1", "2"] })).toBe(false);
  });
  it("grades fill per blank", () => {
    expect(checkAnswer(fill, { kind: "fill", chosenIds: ["c1", "c3"] })).toBe(true);
    expect(checkAnswer(fill, { kind: "fill", chosenIds: ["c3", "c1"] })).toBe(false);
  });
  it("grades spot-flaw", () => {
    expect(checkAnswer(flaw, { kind: "spot-flaw", chosenId: "y" })).toBe(true);
    expect(checkAnswer(flaw, { kind: "spot-flaw", chosenId: "x" })).toBe(false);
  });
  it("rejects an answer of the wrong kind", () => {
    expect(checkAnswer(flaw, { kind: "pick-better", chosenId: "y" })).toBe(false);
  });
});

describe("isComplete", () => {
  it("needs every block placed and every blank filled", () => {
    expect(isComplete(order, { kind: "order", orderedIds: ["1", "2"] })).toBe(false);
    expect(isComplete(order, { kind: "order", orderedIds: ["2", "1", "3"] })).toBe(true);
    expect(isComplete(fill, { kind: "fill", chosenIds: ["c2"] })).toBe(false);
    expect(isComplete(pick, null)).toBe(false);
    expect(isComplete(pick, { kind: "pick-better", chosenId: "a" })).toBe(true);
  });
});
