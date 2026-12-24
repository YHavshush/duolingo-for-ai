import { describe, expect, it } from "vitest";
import { quoteAround, reviewLocally } from "./local";

describe("quotes from the rule-based coach", () => {
  it("quotes the clause around a match, not the matched word", () => {
    const text = "Schrijf een korte mail aan Sanne, ik heb mijn uren nog niet gestuurd.";
    expect(quoteAround(text, "Schrijf", "Taak")).toBe("Schrijf een korte mail aan Sanne");
    expect(quoteAround(text, "mijn", "Context")).toBe("ik heb mijn uren nog niet gestuurd");
  });

  it("shows no quote when there is only a loose word or the label itself", () => {
    expect(quoteAround("Doel", "Doel", "Doel")).toBeUndefined();
    expect(quoteAround("Mijn team.", "Mijn", "Context")).toBeUndefined();
  });

  it("takes a later match when the first one sits in a loose word", () => {
    const { parts } = reviewLocally({ levelId: "0.1", persona: "kantoor", prompt: "Schrijf. Leg in 3 zinnen uit wat jij bent." });
    expect(parts.find((p) => p.id === "taak")?.quote).toBe("Leg in 3 zinnen uit wat jij bent");
  });

  it("never gives a quote shorter than three words, and no sentence twice", () => {
    const prompts = [
      "Leg in 3 zinnen uit wat jij bent, voor iemand die op kantoor werkt en AI nog nooit heeft gebruikt.",
      "Doel: uitleg. Schrijf. Mijn team.",
      "Maak een overzicht voor mijn team zodat ze weten wat er speelt.",
    ];
    for (const levelId of ["0.1", "1.3", "1.10"]) {
      for (const prompt of prompts) {
        const quotes = reviewLocally({ levelId, persona: "kantoor", prompt }).parts.flatMap((p) => p.quote ?? []);
        for (const q of quotes) expect(q.split(/\s+/).length).toBeGreaterThanOrEqual(3);
        expect(new Set(quotes).size).toBe(quotes.length);
      }
    }
  });
});
