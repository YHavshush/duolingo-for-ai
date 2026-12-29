import { describe, expect, it } from "vitest";
import { answerLines, asSentence, capital, comebackLine, parseTable, curlyLevel, splitTable, curlyQuotes, shortQuote } from "./text";

describe("text", () => {
  it("starts with a capital, also behind a quote mark or bold", () => {
    expect(capital("zeg ook wat moet blijven.")).toBe("Zeg ook wat moet blijven.");
    expect(capital('"weet je het zeker?" levert geen bewijs op.')).toBe('"Weet je het zeker?" levert geen bewijs op.');
    expect(capital("één zin")).toBe("Eén zin");
    expect(capital('"…[zelfde opening]… Laat"')).toBe('"…[zelfde opening]… Laat"');
  });

  it("closes a fragment, but adds nothing after a colon", () => {
    expect(asSentence("begrippen van college 3")).toBe("Begrippen van college 3.");
    expect(asSentence("Jij antwoordt:")).toBe("Jij antwoordt:");
    expect(asSentence("Klaar?")).toBe("Klaar?");
  });

  it("puts bullets, numbers and bold labels of an answer on their own lines", () => {
    expect(answerLines('"• Mark: bellen. • Pieter: plannen."')).toBe('"• Mark: bellen.\n• Pieter: plannen."');
    expect(answerLines('"1. Zuid (15 min). 2. Noord (10 min)."')).toBe('"1. Zuid (15 min).\n2. Noord (10 min)."');
    expect(answerLines('"**Thuis:** Joost. **Noord:** af."')).toBe('"**Thuis:** Joost.\n**Noord:** af."');
    expect(answerLines("De levering is op 21 mei. Klaar.")).toBe("De levering is op 21 mei. Klaar.");
    // A note after a quoted answer is not part of the answer.
    expect(answerLines('"Twee dagen." (misschien niet jullie regel)')).toBe('"Twee dagen."\n(misschien niet jullie regel)');
    expect(answerLines('"Zuid (15 min) eerst."')).toBe('"Zuid (15 min) eerst."');
  });

  it("reads a markdown table and leaves other text alone", () => {
    expect(parseTable("| A | B |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |")).toEqual({ head: ["A", "B"], rows: [["1", "2"], ["3", "4"]] });
    expect(parseTable("gewone tekst | met streep")).toBeNull();
    expect(splitTable("Hier is je tabel:\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\nKlopt dit?")).toEqual({
      before: "Hier is je tabel:",
      table: { head: ["A", "B"], rows: [["1", "2"]] },
      after: "Klopt dit?",
    });
    expect(splitTable("Kies a | b.\nOf c.")).toBeNull();
  });
});

it("the line about missed questions counts one as one", () => {
  expect(comebackLine(100, 8)).toBeNull();
  expect(comebackLine(88, 8)).toBe("Je foute vraag komt morgen terug in een korte herhaling.");
  expect(comebackLine(75, 8)).toBe("Je foute vragen komen morgen terug in een korte herhaling.");
  expect(comebackLine(80, 5)).toBe("Je foute vraag komt morgen terug in een korte herhaling.");
  expect(comebackLine(0, 1)).toBe("Je foute vraag komt morgen terug in een korte herhaling.");
});

it("quote marks become curly double ones, apostrophes stay", () => {
  expect(curlyQuotes("over 'klant A' en \"deelnemer 1\".")).toBe("over “klant A” en “deelnemer 1”.");
  expect(curlyQuotes("Wat zijn de 4 P's? Foto's, z'n drieën, 's ochtends en 't kan.")).toBe("Wat zijn de 4 P's? Foto's, z'n drieën, 's ochtends en 't kan.");
  expect(curlyQuotes("\"1. Geef een voorbeeld van 'plaats'.\"")).toBe("“1. Geef een voorbeeld van “plaats”.”");
  expect(curlyQuotes("'foto's van 's avonds' (kort)")).toBe("“foto's van 's avonds” (kort)");
});

it("a level as shown keeps what the learner copies as written", () => {
  const level = { why: "'ja'", options: [{ id: "a", text: '"nee"' }], yourTurn: { kantoor: { prompt: "Zeg 'hoi'" } } };
  expect(curlyLevel(level)).toEqual({ why: "“ja”", options: [{ id: "a", text: "“nee”" }], yourTurn: level.yourTurn });
});

describe("shortQuote", () => {
  it("leaves a short quote as it is", () => {
    expect(shortQuote("Vat deze berichten samen")).toBe("Vat deze berichten samen");
    expect(shortQuote("a".repeat(60))).toBe("a".repeat(60));
  });

  it("cuts a long quote after a whole word, without loose punctuation", () => {
    expect(shortQuote("Ik werk bij een klein team, en morgen is er overleg", 27)).toBe("Ik werk bij een klein team…");
    expect(shortQuote("een twee drie", 8)).toBe("een twee…");
  });

  it("shows a quote over several lines on one", () => {
    expect(shortQuote("eerste regel\ntweede regel")).toBe("eerste regel tweede regel");
  });

  it("cuts one endless word where it is", () => {
    expect(shortQuote("a".repeat(70), 10)).toBe(`${"a".repeat(10)}…`);
  });
});
