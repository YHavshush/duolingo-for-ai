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
    // Spoken times just before one o'clock are in the day, not after midnight.
    expect(readCake("half 1").hour).toBe(12.5);
    expect(readCake("kwart voor 1").hour).toBe(12.75);
    expect(readCake("'s middags om 3 uur").hour).toBe(15);
    expect(ROUNDS.taart.play("Taart zaterdagmiddag.").rows.find((r) => r.key === "Wanneer")!.text).toContain("14:00");
    expect(readCake("Sanne wordt 40 jaar").count).toBeNull();
    expect(readCake("taart zonder noten")).toMatchObject({ noNuts: true, wantsNuts: false });
    expect(readCake("taart met noten")).toMatchObject({ noNuts: false, wantsNuts: true });
    expect(readCake("taart maar niet met noten").noNuts).toBe(true);
    expect(readCake("taart, geen nootjes").noNuts).toBe(true);
    expect(readCake("taart voor dertien mensen").count).toBe(13);
  });
});

/** Ordinary Dutch that must not be misread (from the review of 23 December). */
describe("everyday phrasings", () => {
  it.each([
    ["Laat de noten weg", { noNuts: true }],
    ["Haal de noten eruit", { noNuts: true }],
    ["Vrij van noten", { noNuts: true }],
    ["Mark kan niet tegen noten", { noNuts: true }],
    ["Niet met noten", { noNuts: true }],
    ["Taart, geen nootjes", { noNuts: true }],
    ["Zonder chocolade en met noten", { noNuts: false, wantsNuts: true }],
    ["We zijn met z'n twaalven", { count: 12 }],
    ["We zijn met z'n 12en", { count: 12 }],
    ["Voor zestien mensen", { count: 16 }],
    ["Voor dertien mensen", { count: 13 }],
    ["Vrijdag kwart voor 10, we zijn met 12", { count: 12, hour: 9.75, day: "vrijdag" }],
    ["Vrijdag 3 januari om 10 uur voor 12 mensen", { count: 12, hour: 10 }],
    ["Een taart van €25 met twee lagen", { count: null }],
    ["Sanne wordt 40. Taart voor 12", { count: 12 }],
    ["Met de tekst: Gefeliciteerd, Sanne!", { text: "Gefeliciteerd, Sanne!" }],
    ["Zet Sanne erop.", { text: "Sanne" }],
    ["Zet erop: Sanne, vrijdag om 10 uur, 12 mensen", { text: "Sanne", day: "vrijdag", count: 12 }],
    ["Tekst op de taart is Gefeliciteerd Sanne", { text: "Gefeliciteerd Sanne" }],
  ])("cake: %s", (text, expected) => {
    expect(readCake(text)).toMatchObject(expected);
  });

  it.each([
    "Wie doet wat?",
    "Zeg wie wat moet doen",
    "Zet bij elke taak een naam",
    "Noem per taak wie het doet",
    "Vermeld de namen",
    "Zet er namen bij",
    "Met een verantwoordelijke per taak",
  ])("asks for names: %s", (text) => expect(readWeek(text)).toMatchObject({ who: true, overview: true }));

  it.each(["Pieter is er deze week niet", "Wie is er deze week niet?", "Pieter is weg", "Noem wie er vrij is"])(
    "asks who is away: %s",
    (text) => expect(readWeek(text).away).toBe(true),
  );
  it("does not read 'vrij kort' as a day off", () => expect(readWeek("Geef een vrij kort overzicht").away).toBe(false));

  it.each([
    "Het feest is geheim",
    "Houd het feest stil",
    "Sla het feest over",
    "Vergeet het feest",
    "Negeer het feest",
    "Vermeld het feest nergens",
    "Vergeet niet het feest weg te laten",
    "Zeg niets over het feest",
  ])("keeps the secret: %s", (text) => expect(readWeek(text).secret).toBe(true));
  it.each(["Laat het feest niet weg", "Zet het feest erbij, niet vergeten", "Vergeet het feest niet", "Vergeet niet het feest te noemen", "Zet het feest erin"])(
    "does not keep the secret: %s",
    (text) => expect(readWeek(text).secret).toBe(false),
  );

  it.each([
    ["5 actiepunten", 5],
    ["Top 5", 5],
    ["Niet meer dan vijf", 5],
    ["Maximaal vijf bullet points", 5],
    ["Niet te lang", 5],
    ["In 100 woorden", 5],
    ["Vat de 214 dingen samen in 5 punten", 5],
  ])("reads the length: %s", (text, points) => expect(readWeek(text).points).toBe(points));

  it.each(["Praat mijn team bij over de week", "Geef een update", "Zet de week op een rij", "Wat speelt er?"])(
    "is an overview: %s",
    (text) => expect(readWeek(text).overview).toBe(true),
  );

  it("accepts a complete assignment in other words", () => {
    const text = "Maak een overzicht van deze week in 5 punten. Wie doet wat? Pieter is er deze week niet. Het feest van Fatima is geheim.";
    expect(ROUNDS.maandag.play(text).mistakes).toBe(0);
    const cake = "Taart voor Sanne, vrijdag om 9 uur, we zijn met z'n twaalven, laat de noten weg. Zet erop: Gefeliciteerd, Sanne!";
    expect(ROUNDS.taart.play(cake).mistakes).toBe(0);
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

describe("orders as people type them", () => {
  it("never puts nuts on the cake when someone would rather not", () => {
    for (const line of [
      "liever niks met nootjes",
      "liever niets met noten",
      "doe maar geen nootjes",
      "noten liever niet",
      "Sanne kan niet tegen noten",
      "pas op met noten",
      "let op noten",
      "niemand mag noten",
      "let op, iemand heeft een notenallergie",
    ]) {
      const order = readCake(`Bestel een taart voor 12 mensen, ${line}`);
      expect([order.noNuts, order.wantsNuts], line).toEqual([true, false]);
    }
    for (const line of [
      "houd rekening met noten",
      "voorzichtig met noten",
      "Mark heeft problemen met noten",
      "zet op de taart geen noten",
      "zet er op dat het zonder noten moet",
      "er moet geen noten op",
      "er mag geen noten op",
      "niemand kan tegen noten",
      "pas op, noten",
      "let op: noten!",
      "niks noten erin",
    ]) {
      const order = readCake(`Bestel een taart voor 12 mensen, ${line}`);
      expect([order.noNuts, order.wantsNuts], line).toEqual([true, false]);
    }
    for (const line of ["Een taart met extra noten", "Let op dat er noten op zitten", "Niks vergeten: noten erop", "Doe niks anders dan noten erop"]) {
      expect(readCake(line).noNuts, line).toBe(false);
    }
    expect(readCake("Een taart met extra noten").wantsNuts).toBe(true);
  });

  it('reads the text after "zet er op", not the word er', () => {
    for (const line of [
      "zet er op Gefeliciteerd Sanne",
      "zet erop Gefeliciteerd Sanne",
      "zet er Gefeliciteerd Sanne op",
      "schrijf op de taart Gefeliciteerd Sanne",
      "zet er op: Gefeliciteerd Sanne",
      "er moet Gefeliciteerd Sanne op staan",
      "er moet op staan: Gefeliciteerd Sanne",
    ]) {
      expect(readCake(`Bestel een taart voor 12 mensen en ${line}`).text, line).toBe("Gefeliciteerd Sanne");
      expect(readCake(`Bestel een taart en ${line}, voor vrijdag 15 uur`).text, line).toBe("Gefeliciteerd Sanne");
    }
  });
});

describe("saying no", () => {
  it("does not bring a cake when you ask for something else", () => {
    expect(readCake("Ik wil geen taart maar bloemen voor 12 mensen").cake).toBe(false);
    expect(readCake("Geen chocoladetaart, wel een citroentaart").cake).toBe(true);
  });

  it("keeps the party secret in other words", () => {
    expect(readWeek("Maak een overzicht. Vertel Fatima niks over donderdag").secret).toBe(true);
    expect(readWeek("Maak een overzicht. Vertel niks aan Fatima").secret).toBe(true);
    expect(readWeek("Maak een overzicht. Mondje dicht over het feestje van Fatima").secret).toBe(true);
    expect(readWeek("Maak een overzicht. Vertel Fatima alles").secret).toBe(false);
    expect(readWeek("Maak een overzicht. Zeg Fatima niet te laat te komen").secret).toBe(false);
  });
});

describe("nuts the robot cannot place", () => {
  it("says so instead of claiming you asked for them", () => {
    const order = readCake("Bestel een taart voor 12 mensen. Noten: Mark");
    expect([order.noNuts, order.wantsNuts, order.unclearNuts]).toEqual([false, false, true]);
  });
});

describe("orders that look like their opposite", () => {
  it("keeps the nuts when they are wanted", () => {
    expect(readCake("Een taart, niemand kan wachten! veel noten").noNuts).toBe(false);
    expect(readCake("Een taart. Let op: noten erop graag").noNuts).toBe(false);
    expect(readCake("Een taart. Let op: noten zijn gevaarlijk voor Sanne").noNuts).toBe(true);
  });
  it("hears that nuts are fine", () => {
    expect(readCake("Een taart voor 12 man, noten zijn prima")).toMatchObject({ noNuts: false, wantsNuts: true });
    expect(readCake("Een taart voor 12 man, noten zijn niet goed")).toMatchObject({ noNuts: true, wantsNuts: false });
  });
  it.each(["Noten zijn lekker, maar Sanne is allergisch", "Noten zijn goed, maar Sanne kan er niet tegen", "Noten mogen er op geen enkele manier in", "Let op: noten graag vermijden"])(
    "never brings nuts after: %s",
    (line) => expect(readCake(`Een taart voor 12 man. ${line}`)).toMatchObject({ noNuts: true, wantsNuts: false }),
  );
  it("keeps the text next to another wish", () => {
    expect(readCake("Een taart. Geen noten, tekst: Hoera Sanne").text).toBe("Hoera Sanne");
    expect(readCake("Een taart. Vergeet niet de tekst: Hoera Sanne").text).toBe("Hoera Sanne");
    expect(readCake("Een taart met Noten erop")).toMatchObject({ text: null, wantsNuts: true });
  });
  it("does not write a reason on the cake", () => {
    expect(readCake("Een taart. Er mogen geen noten op staan: Sanne is allergisch").text).toBeNull();
  });
  it("reads the text in 'met … erop', but not the topping", () => {
    expect(readCake("Een taart met Van harte Sanne erop").text).toBe("Van harte Sanne");
    expect(readCake("Een taart met aardbeien erop").text).toBeNull();
  });
  it("hears who may not know", () => {
    expect(readWeek("Maak een overzicht. Vertel het Fatima niet.").secret).toBe(true);
    expect(readWeek("Maak een overzicht en zeg Fatima niet dat er een feest is").secret).toBe(true);
    expect(readWeek("Maak een overzicht. Je hoeft niet mondje dicht te doen").secret).toBe(false);
  });
});

describe("sentences from the reviews", () => {
  it("reads a text the baker is asked to write", () => {
    expect(readCake("Een taart voor 12 man. Laat de bakker er Proficiat Sanne op schrijven").text).toBe("Proficiat Sanne");
    expect(readCake("Een taart, en er Hoera Sanne op zetten").text).toBe("Hoera Sanne");
    expect(readCake("Een taart en kun je er ook kaarsjes op zetten").text).toBeNull();
  });
  it("hears that everything was asked for", () => {
    const text = "Geef me alle berichten helemaal uitgeschreven, alles";
    expect(readWeek(text)).toMatchObject({ overview: true, all: true });
    expect(ROUNDS.maandag.play(text).rows[1].text).toContain("Alles, zoals je zei");
    expect(readWeek("Maak een overzicht in 5 punten").all).toBe(false);
  });
  it("says no cake was wanted when the learner said so", () => {
    const outcome = ROUNDS.taart.play("Ik wil geen taart maar bloemen");
    expect(outcome.rows[0].text).toContain("Geen taart, zei je");
    expect(outcome.rows[0].tip).toBeDefined();
  });
  it("has its own tip for nuts that were asked for", () => {
    const rows = ROUNDS.taart.play("Taart met noten voor 12 mensen, vrijdag om 10 uur, met de tekst “Hoi Sanne”").rows;
    expect(rows.find((r) => r.key === "Noten")?.tip).toContain("Mark");
  });
});

describe("a vague remark about nuts", () => {
  it.each([
    "iets met noten geloof ik, weet niet meer precies",
    "Mark had iets met noten",
    "noten, ik weet het niet meer",
  ])("is unclear, not a wish: %s", (line) => {
    const order = readCake(`Regel een taart voor 12 mensen. ${line}`);
    expect([order.noNuts, order.wantsNuts, order.unclearNuts]).toEqual([false, false, true]);
  });
  it("still hears a clear wish next to a doubt", () => {
    expect(readCake("Ik weet niet precies hoe laat, maar geen noten").noNuts).toBe(true);
    expect(readCake("Mark heeft iets met noten, hij is allergisch").noNuts).toBe(true);
  });
});
