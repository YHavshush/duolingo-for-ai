import { describe, expect, it } from "vitest";
import { firstStep, showsLanding, skipsWelcome, START_LINK } from "./start";

const search = (url: string) => new URL(url, "https://luktie.nl").searchParams;

describe("where the start screen opens", () => {
  it("skips the welcome only for the link of the landing page", () => {
    expect(skipsWelcome(search(START_LINK))).toBe(true);
    for (const url of ["/", "/?via=gedeeld"]) expect(skipsWelcome(search(url))).toBe(false);
  });

  it("opens a new visitor on the welcome, or on the first question", () => {
    expect(firstStep(false, false, false)).toBe(0);
    expect(firstStep(false, false, true)).toBe(1);
  });

  it("shows the landing page only to a signed-out visitor who did not come through it", () => {
    expect(showsLanding(false, false, false)).toBe(true);
    // "Begin gratis", an account, and the goodbye after deleting one.
    expect(showsLanding(true, false, false)).toBe(false);
    expect(showsLanding(false, true, false)).toBe(false);
    expect(showsLanding(false, false, true)).toBe(false);
  });

  it("does not change where an account starts", () => {
    for (const skip of [false, true]) {
      expect(firstStep(true, false, skip)).toBe(1);
      expect(firstStep(true, true, skip)).toBe(2);
    }
  });
});
