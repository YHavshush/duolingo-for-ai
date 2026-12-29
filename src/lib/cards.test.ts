import { describe, expect, it } from "vitest";
import { levels } from "@/content/levels";
import { PERSONAS } from "@/content/types";
import { cardHeading, cardPages } from "./cards";

// No lesson text is long enough to be split any more, so the splitting is tried on a fixed one.
const long = "**Een** zin met een \"citaat\" erin, die de pagina helpt te vullen. ".repeat(8).trim();
const all = [long, ...levels.flatMap((l) => l.cards.flatMap((c) => PERSONAS.map((p) => c.text[p]))).filter(Boolean)];
const flat = (text: string) => text.replace(/\s+/g, " ").trim();

describe("explanation cards", () => {
  it("lifts a bold opening phrase into the heading", () => {
    expect(cardHeading("**AI-assistent:** een programma.")).toEqual({ heading: "AI-assistent", body: "Een programma." });
    expect(cardHeading("**Werkgeheugen** is wat hij ziet.").heading).toBeNull();
  });

  it("splits long cards into short pages without losing a word", () => {
    for (const text of all) {
      const pages = cardPages(text);
      expect(flat(pages.join(" "))).toBe(flat(text));
      for (const page of pages) {
        // Bold and quotes are never cut open.
        expect((page.match(/\*\*/g)?.length ?? 0) % 2, page).toBe(0);
        expect((page.match(/"/g)?.length ?? 0) % 2, page).toBe(0);
      }
    }
    expect(all.some((text) => cardPages(text).length > 1)).toBe(true);
  });

  it("keeps a paragraph that fits on one page together", () => {
    for (const text of all) {
      const pages = cardPages(text);
      for (const line of text.split("\n").filter((l) => l && l.split(/\s+/).length <= 40)) {
        expect(pages.some((page) => page.includes(line)), line).toBe(true);
      }
    }
  });
});
