import { describe, expect, it } from "vitest";
import { addFact, ROUND_IDS, ROUNDS, type RoundId, type RowKey } from "./rounds";

const full = (id: RoundId) => [ROUNDS[id].start, ...ROUNDS[id].facts.map((f) => f.add)].join(" ");

/** One assignment for every ending. */
const routes: Record<RoundId, Record<string, string>> = {
  taart: {
    cactus: "Regel iets leuks voor Sanne, vrijdag om 10 uur.",
    nacht: "Taart zondag om 3 uur",
    leeg: "Taart maandag om 10 uur",
    toren: "Taart voor 100 mensen, vrijdag om 10 uur, zonder noten, met de tekst “Hoi Sanne”",
    klein: "Taart voor 4 mensen, vrijdag om 10 uur, zonder noten, met de tekst “Hoi Sanne”",
    nies: "Taart voor 12 mensen, vrijdag om 10 uur, met de tekst “Hoi Sanne”",
    tekst: "Taart voor 12 mensen, vrijdag om 10 uur, zonder noten",
    goed: full("taart"),
  },
  maandag: {
    ode: "Doe iets met deze week.",
    rol: "Overzicht met namen, wie is er ziek, zonder feest",
    iemand: "Overzicht in 5 punten, wie is er ziek, zonder feest",
    spanje: "Overzicht in 5 punten met namen, zonder feest",
    feest: "Overzicht in 5 punten met namen, wie is er ziek",
    goed: full("maandag"),
  },
};

const intended: Record<RoundId, string[]> = { taart: ["toren", "nacht", "cactus"], maandag: ["ode", "rol", "feest"] };

describe.each(ROUND_IDS)("round %s", (id) => {
  const round = ROUNDS[id];

  it("starts with something to guess", () => {
    expect(round.play(round.start).mistakes).toBeGreaterThan(0);
  });

  it("has no mistakes once all four facts are added to the start text", () => {
    expect(round.facts).toHaveLength(4);
    const outcome = round.play(full(id));
    expect(outcome.mistakes).toBe(0);
    expect(outcome.guesses).toEqual([]);
    expect(outcome.endings).toEqual(["goed"]);
  });

  it("marks exactly its own fact as known when one is added", () => {
    round.facts.forEach((fact, i) => {
      expect(fact.has(round.start)).toBe(false);
      expect(round.facts.map((other) => other.has(`${round.start} ${fact.add}`))).toEqual(
        round.facts.map((_, j) => j === i),
      );
    });
  });

  it("can reach every ending", () => {
    expect(Object.keys(routes[id]).sort()).toEqual(round.endings.map((e) => e.id).sort());
    for (const [ending, text] of Object.entries(routes[id])) expect(round.play(text).endings).toContain(ending);
  });

  it("gives each preset its own ending first", () => {
    expect(round.presets.map((p) => round.play(p.text).endings[0])).toEqual(intended[id]);
  });

  it("has a tip from the robot for every row", () => {
    const keys = new Set<RowKey>(Object.values(routes[id]).flatMap((text) => round.play(text).rows.map((r) => r.key)));
    expect(keys.size).toBe(5);
    for (const key of keys) expect(round.tips[key]).toBeTruthy();
  });

  it("draws every outcome without gaps", () => {
    for (const text of Object.values(routes[id])) {
      const outcome = round.play(text);
      const drawing = outcome.room("x") + outcome.prop() + Array.from({ length: 12 }, (_, i) => outcome.mood(i)).join();
      expect(drawing).not.toMatch(/undefined|NaN|null/);
    }
  });
});

describe("the line about the time", () => {
  const when = (time: string) =>
    ROUNDS.taart.play(`Een taart ${time}, voor 12 mensen, zonder noten`).rows.find((r) => r.key === "Wanneer")?.text;

  it("says a given day and hour back as you would say it", () => {
    expect(when("vrijdag om 14 uur")).toBe("Vrijdag om 14\u00a0uur, zoals je zei. Er is niemand: het feestje was al om 10\u00a0uur.");
    expect(when("maandag om 9 uur")).toBe("Maandag om 9\u00a0uur, zoals je zei. Er is niemand: het feestje is vrijdag om 10\u00a0uur.");
  });

  it("says the right time the same way", () => {
    expect(when("vrijdag om 10 uur")).toBe("Vrijdag om 10\u00a0uur. Iedereen is er.");
  });

  it("handles half and quarter hours", () => {
    expect(when("vrijdag om 14:30")).toBe("Vrijdag om 14:30, zoals je zei. Er is niemand: het feestje was al om 10\u00a0uur.");
    expect(when("vrijdag om half negen")).toMatch(/^Vrijdag om 8:30, zoals je zei\./);
    expect(when("vrijdag om kwart over drie 's middags")).toMatch(/^Vrijdag om 15:15, zoals je zei\./);
  });
});

describe("what the robot says with nothing to guess", () => {
  const taart = (when: string) =>
    ROUNDS.taart.play(`Een taart ${when}, voor 12 mensen, zonder noten, met de tekst “Hoi Sanne”`);

  it("says everything is there only when nothing is left open", () => {
    expect(taart("vrijdag om 10 uur").ready).toBe("Alles staat erin. Ik hoef niets te gokken!");
    expect(ROUNDS.maandag.play(full("maandag")).ready).toBe("Alles staat erin. Ik hoef niets te gokken!");
  });

  it("says the given day back when it is not the party's", () => {
    expect(taart("zaterdagmiddag om 3 uur")).toMatchObject({ guesses: [], ready: "Zaterdag dus? Oké." });
    expect(taart("vrijdag om 15 uur")).toMatchObject({ guesses: [], ready: "Vrijdag om 15:00 dus? Oké." });
  });

  it("says it is unsure only when the nuts are the one thing it cannot place", () => {
    const unclear = ROUNDS.taart.play("Een taart vrijdag om 10 uur, voor 12 mensen, met de tekst “Hoi Sanne”, noten: Mark");
    expect(unclear.rows.find((r) => r.key === "Noten")?.ok).toBe(false);
    expect(unclear.ready).toBe("Eén ding snap ik niet helemaal. Ik begin alvast.");
    const late = ROUNDS.taart.play("Een taart zaterdag om 3 uur, voor 12 mensen, met de tekst “Hoi Sanne”, noten: Mark");
    expect(late.ready).toBe("Zaterdag dus? Oké.");
  });

  it("promises nothing when something else is wrong", () => {
    const long = ROUNDS.maandag.play(ROUNDS.maandag.presets[1].text);
    expect(long).toMatchObject({ guesses: [], ready: "Oké, ik doe precies wat je zegt." });
  });
});

describe("the cake's time chip", () => {
  const chip = ROUNDS.taart.facts[0];
  it.each([
    ["Kom om 15 uur", "Kom om 10 uur. Zorg dat hij er vrijdag om 10 uur is."],
    ["vrijdag 14:00", "vrijdag 10 uur"],
    ["Taart vrijdag om half 3", "Taart vrijdag om 10 uur"],
    ["Regel een taart voor Sanne.", "Regel een taart voor Sanne. Zorg dat hij er vrijdag om 10 uur is."],
    ["Kom om 15 uur Zorg dat hij er vrijdag om 10 uur is.", "Kom om 10 uur Zorg dat hij er vrijdag om 10 uur is."],
    ["Vrijdag om 15 uur, of om 16 uur", "Vrijdag om 10 uur, of om 10 uur"],
    ["Maandagmiddag om 3 uur ’s middags taart", "Vrijdag om 10 uur taart"],
    ["Vrijdag om 15 uur, zet erop: “Om 3 uur feest”", "Vrijdag om 10 uur, zet erop: “Om 3 uur feest”"],
  ])("%s", (typed, after) => {
    const text = addFact(chip, typed);
    expect(text).toBe(after);
    expect(chip.has(text)).toBe(true);
  });
});
