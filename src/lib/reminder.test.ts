import { describe, expect, it } from "vitest";
import { hourLabel, hourOptions, offerHour } from "./reminder";

describe("offerHour", () => {
  it("is the current whole hour in Amsterdam, in winter and summer time", () => {
    expect(offerHour(new Date("2026-12-24T16:59:00Z"))).toBe(17);
    expect(offerHour(new Date("2026-07-24T15:05:00Z"))).toBe(17);
  });

  it("stays between 07:00 and 21:00", () => {
    expect(offerHour(new Date("2026-12-24T02:00:00Z"))).toBe(7);
    expect(offerHour(new Date("2026-12-24T22:30:00Z"))).toBe(21);
    // Midnight in Amsterdam is hour 0, not 24.
    expect(offerHour(new Date("2026-12-24T23:00:00Z"))).toBe(7);
  });
});

describe("hourOptions", () => {
  it("runs from 07:00 to 21:00", () => {
    const hours = hourOptions(17);
    expect(hours).toHaveLength(15);
    expect(hours[0]).toBe(7);
    expect(hours.at(-1)).toBe(21);
  });

  it("keeps a stored hour outside that range, in order", () => {
    expect(hourOptions(6)[0]).toBe(6);
    expect(hourOptions(22).at(-1)).toBe(22);
  });
});

describe("hourLabel", () => {
  it("writes two digits", () => {
    expect(hourLabel(7)).toBe("07:00");
    expect(hourLabel(21)).toBe("21:00");
  });
});
