import { describe, expect, it } from "vitest";
import { planScroll } from "./scroll";

const box = (top: number, height = 60) => ({ top, bottom: top + height });

describe("planScroll", () => {
  it("does nothing when there is nothing to show", () => {
    expect(planScroll({ wrong: [], missed: [] }, 400)).toEqual({ by: 0, fits: true });
  });
  it("shows the wrong pick and a missed answer above it", () => {
    // Missed at 500, the learner's pick at 700: both end above the sheet.
    const { by, fits } = planScroll({ wrong: [box(700)], missed: [box(500)], right: box(500) }, 400);
    expect(fits).toBe(true);
    expect(500 - by).toBeGreaterThanOrEqual(0);
    expect(760 - by).toBeLessThanOrEqual(400);
  });
  it("starts at the wrong pick, not at a missed answer, when they do not fit together", () => {
    expect(planScroll({ wrong: [box(900)], missed: [box(100)] }, 400)).toEqual({ by: 892, fits: false });
  });
  it("starts at the right answer when it is above the wrong pick and they do not fit together", () => {
    // "Meer" points down to the pick; nothing points up.
    expect(planScroll({ wrong: [box(900)], missed: [], right: box(100) }, 400)).toEqual({ by: 92, fits: false });
    expect(planScroll({ wrong: [box(100)], missed: [], right: box(900) }, 400)).toEqual({ by: 92, fits: false });
  });
  it("adds more mistakes only while they fit", () => {
    const { by } = planScroll({ wrong: [box(500), box(600), box(1500)], missed: [] }, 400);
    expect(by).toBe(260);
  });
  it("shows the example output as far as it can without losing the mistake", () => {
    expect(planScroll({ wrong: [box(300)], missed: [], right: box(500), more: box(570, 400) }, 400).by).toBe(292);
  });
  it("shows the whole example output when it fits", () => {
    expect(planScroll({ wrong: [], missed: [], right: box(500), more: box(570, 100) }, 400).by).toBe(270);
  });
});
