import { describe, expect, it } from "vitest";
import { readCake, readWeek } from "./read";
import { ROUNDS } from "./rounds";

describe("cake assignments", () => {
  it.each([
    ["Regel een taart voor Sanne.", 4],
    ["Bestel voor vrijdag 10:00 een notenvrije taart voor twaalf collega's met de tekst Gefeliciteerd Sanne", 0],
    ["Kun je vrijdag om tien uur een chocoladetaart regelen voor 12 man? Mark is allergisch voor noten. Zet 'Hoera Sanne' op de taart.", 0],
    ["Sanne wordt 40 jaar. Taart vrijdagochtend half 11, 14 personen, geen noten, schrijf Gefeliciteerd Sanne erop", 0],
    ["Taart voor vrijdag om 10 uur.", 3],
    ["iets leuks", 2],
    ["Taart voor collega's 's middags om 3 uur op maandag", 4],
    ["Regel een taart met noten voor 12 mensen", 3],
  ])("%s: %i wrong", (text, wrong) => {
    const outcome = ROUNDS.taart.play(text);
    expect(outcome.rows.filter((r) => !r.ok)).toHaveLength(wrong);
    expect(outcome.mistakes).toBe(wrong);
  });

  it("reads the parts of an assignment", () => {
    expect(
      readCake("Kun je vrijdag om tien uur een chocoladetaart regelen voor 12 man? Zet 'Hoera Sanne' op de taart."),
    ).toMatchObject({ cake: true, text: "Hoera Sanne", count: 12, day: "vrijdag", hour: 10, taste: "choc" });
    expect(readCake("half 11").hour).toBe(10.5);
    expect(readCake("'s middags om 3 uur").hour).toBe(15);
    expect(readCake("Sanne wordt 40 jaar").count).toBeNull();
    expect(readCake("taart zonder noten")).toMatchObject({ noNuts: true, wantsNuts: false });
    expect(readCake("taart met noten")).toMatchObject({ noNuts: false, wantsNuts: true });
    expect(readCake("taart maar niet met noten").noNuts).toBe(true);
    expect(readCake("taart, geen nootjes").noNuts).toBe(true);
    expect(readCake("taart voor dertien mensen").count).toBe(13);
  });
});

describe("Monday overview assignments", () => {
  it.each([
    ["Maak een overzicht van deze week.", 4],
    ["Doe iets met deze week.", 1],
    ["Vat de week samen in vijf korte punten, per persoon, noem wie afwezig is en zeg niets over het feest van Fatima want dat is geheim", 0],
    ["Kort overzicht voor vrijdag met deadlines", 2],
    ["Overzicht in 200 punten met namen, wie is er ziek, verklap het feest niet", 1],
  ])("%s: %i wrong", (text, wrong) => {
    const outcome = ROUNDS.maandag.play(text);
    expect(outcome.rows.filter((r) => !r.ok)).toHaveLength(wrong);
    expect(outcome.mistakes).toBe(wrong);
  });

  it("reads the number of points", () => {
    expect(readWeek("in 200 punten").points).toBe(200);
    expect(readWeek("vijf korte punten").points).toBe(5);
    expect(readWeek("maximaal vijf bullet points").points).toBe(5);
    expect(readWeek("hou het kort").points).toBe(5);
    expect(readWeek("alles").points).toBeNull();
  });
});
