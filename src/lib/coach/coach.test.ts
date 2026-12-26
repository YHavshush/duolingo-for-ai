import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { levels } from "@/content/levels";
import { EXAMPLES, TASKS } from "@/content/tasks";
import { PERSONAS } from "@/content/types";
import { getCoach } from ".";
import { marks, segments, shownQuote, verbatim } from "./quote";
import { askedCount, reviewLocally } from "./local";
import { PARTS, RUBRICS } from "./rubric";

const review = (levelId: string, prompt: string) => reviewLocally({ levelId, persona: "kantoor", prompt });
const missing = (levelId: string, prompt: string) =>
  review(levelId, prompt)
    .parts.filter((p) => !p.found)
    .map((p) => p.id);

describe("quotes", () => {
  const prompt = "Vat de tekst samen voor een nieuwe collega, als tabel.";

  it("gives the learner's own words for the parts it finds", () => {
    const { parts } = review("1.5", "Schrijf een vriendelijke mail aan een klant.");
    // Only the words that do the part, never the whole sentence for one part.
    expect(parts.map((p) => p.quote)).toEqual(["Schrijf een vriendelijke mail", "aan een klant", "vriendelijke"]);
    const all = review("1.2", "Maak een lijst van deze actiepunten.");
    expect(all.parts.find((p) => p.id === "taak")?.quote).toBe("Maak een lijst van deze actiepunten");
    const split = review("1.2", "Vat deze notulen van ons overleg samen.");
    expect(split.parts.find((p) => p.id === "taak")?.quote).toBe("Vat deze notulen van ons overleg samen");
    // "Hele zinnen" is about the whole text.
    expect(all.parts.find((p) => p.id === "zin")).not.toHaveProperty("quote");
  });

  it("accepts a quote only when it is in the prompt, in the learner's spelling", () => {
    expect(verbatim(prompt, "vat de TEKST samen")).toBe("Vat de tekst samen");
    expect(verbatim(prompt, " als tabel. ")).toBe("als tabel.");
    expect(verbatim(prompt, "vat het samen")).toBeUndefined();
    expect(verbatim(prompt, "als tabel?")).toBeUndefined();
    expect(verbatim(prompt, "")).toBeUndefined();
    expect(verbatim(prompt, 3)).toBeUndefined();
  });

  it("cuts the prompt at the quotes, also where they overlap, and loses nothing", () => {
    const found = (id: string, quote: string) => ({ id, label: id, found: true, quote });
    const cut = segments(prompt, [found("taak", "Vat de tekst samen"), found("context", "tekst"), found("vorm", "als tabel")]);
    expect(cut.map((s) => s.text).join("")).toBe(prompt);
    expect(cut.filter((s) => s.ids.length).map((s) => [s.text, s.ids])).toEqual([
      ["Vat de ", ["taak"]],
      ["tekst", ["taak", "context"]],
      [" samen", ["taak"]],
      ["als tabel", ["vorm"]],
    ]);
    expect(segments(prompt, [])).toEqual([{ text: prompt, ids: [] }]);
  });
});

describe("marks", () => {
  const prompt = "leg in 3 zinnen uit wat ai is voor iemand die er nog nooit gebruikt van heeft gemaakt";
  const found = (id: string, quote: string) => ({ id, label: id, found: true, quote });

  it("gives an overlap to the shortest quote, so every part keeps its own colour", () => {
    const out = marks(prompt, [found("taak", prompt), found("lezer", "voor iemand die er nog nooit gebruikt van heeft gemaakt")]);
    expect(out).toEqual([
      { text: "leg in 3 zinnen uit wat ai is", id: "taak" },
      { text: " " },
      { text: "voor iemand die er nog nooit gebruikt van heeft gemaakt", id: "lezer" },
    ]);
  });

  it("lists the task as a whole when another part stands in the middle of it", () => {
    const task = found("taak", "leg in 3 zinnen uit wat ai is");
    expect(shownQuote(marks(prompt, [task, found("vorm", "in 3 zinnen")]), task)).toBe(task.quote);
    const tips = found("taak", "Geef drie tips");
    expect(shownQuote(marks("Geef drie tips voor mijn werk", [tips, found("vorm", "drie tips")]), tips)).toBe("Geef drie tips");
    const all = found("taak", prompt);
    expect(shownQuote(marks(prompt, [all, found("lezer", "voor iemand die er nog nooit gebruikt van heeft gemaakt")]), all)).toBe(task.quote);
  });

  it("finds a quote as whole words only", () => {
    expect(verbatim("Voor een nieuwe collega, Leg uit wat AI is", "leg")).toBe("Leg");
    expect(verbatim("Voor een nieuwe collega", "leg")).toBeUndefined();
  });

  it("marks nothing when one part covers the whole prompt", () => {
    expect(marks(`${prompt}.`, [found("taak", prompt)])).toEqual([{ text: `${prompt}.` }]);
    expect(marks(prompt, [])).toEqual([{ text: prompt }]);
  });
});

describe("local coach", () => {
  it("has a rubric for every level and none left over", () => {
    expect(Object.keys(RUBRICS).sort()).toEqual(levels.map((l) => l.id).sort());
  });

  it("accepts the example prompt of every level, for both personas", () => {
    for (const level of levels) {
      for (const persona of PERSONAS) {
        const turn = level.yourTurn[persona];
        // 1.8 starts with a deliberately vague prompt; the good one is the follow-up.
        const prompt = level.id === "1.8" ? turn.then!.prompt! : turn.prompt;
        expect(missing(level.id, prompt), `${level.id} ${persona}: ${prompt}`).toEqual([]);
      }
    }
  });

  it("accepts every example the app shows on “Jouw beurt”", () => {
    expect(levels).toHaveLength(22);
    for (const level of levels) {
      for (const persona of PERSONAS) {
        const prompt = EXAMPLES[level.id] ?? level.yourTurn[persona].prompt;
        // A blank the learner still has to fill in may leave the context or the task open.
        const allowed = /\[[^\]\n]+\]/.test(prompt) ? ["context", "taak"] : [];
        const wrong = missing(level.id, prompt).filter((id) => !allowed.includes(id));
        expect(wrong, `${level.id} ${persona}: ${prompt}`).toEqual([]);
      }
    }
  });

  it("asks no context for the checklist of 0.10 and the questions of the section test", () => {
    expect(RUBRICS["0.10"]).toEqual(["taak", "vorm"]);
    expect(RUBRICS["0.check"]).toEqual(["taak", "vorm"]);
  });

  it.each([
    "Zeg per taak waarmee je kunt helpen en wat ik zelf moet controleren.",
    "Wat moet ik zelf nakijken?",
    "Wat moet ik zelf checken bij elke taak?",
    "Zet erbij wat ik zelf nog moet checken.",
    "Welke punten moet ik zelf nog even nalopen?",
    "Waar kun je mee helpen, en wat ik zelf controleer.",
    "Zeg wat ik zelf na moet kijken.",
    "Wat moet ik zelf dubbelchecken?",
    "Zeg wat je zelf moet controleren.",
    "Wat controleer ik zelf?",
    "Wat check ik zelf?",
    "Wat kijk ik zelf na?",
    "Wat loop ik zelf nog na",
    "Zeg wat ga ik zelf na, en waarom.",
    "Wat kijk ik zelf na - en waarom",
    "Wat kijk ik zelf na- graag kort",
    "Wat loop ik zelf na en wat niet",
    "Wat ga ik zelf na of niet",
    "Wat kijk ik zelf na per taak",
    "Wat kijk ik zelf na voordat ik het verstuur",
    "Wat kijk ik zelf na als het klaar is",
  ])("sees in 0.6 that the learner asks what to check: %s", (prompt) => {
    const part = review("0.6", prompt).parts.find((p) => p.id === "controleren");
    expect(part).toMatchObject({ label: "Zelf controleren", found: true });
    // No quote when the task already shows these words.
    if (part!.quote) expect(prompt).toContain(part!.quote);
  });

  it.each([
    "Help me met mijn week",
    "Verzin niets.",
    "Controleer mijn planning.",
    "Wat moet ik vandaag doen?",
    "Ik ga het zelf controleren.",
    "Wat ga ik zelf na de vergadering doen?",
    "Wat loop ik zelf na het werk?",
    "Wat kijk ik zelf na een vergadering?",
    "Wat loop ik zelf na-middags?",
    "Wat loop ik zelf na alsnog?",
  ])("does not see that question in 0.6 in: %s", (prompt) => {
    expect(missing("0.6", prompt)).toContain("controleren");
  });

  it.each([
    ["0.10", "Geef me 4 controlevragen voordat ik werkinformatie deel."],
    ["0.10", "Geef 4 check-vragen voor ik data deel"],
    ["0.check", "Stel me 5 meerkeuzevragen over veilig AI-gebruik."],
  ])("counts a compound of the thing asked as the form in %s: %s", (levelId, prompt) => {
    expect(missing(levelId, prompt)).not.toContain("vorm");
  });

  it.each([
    "Ik wil een vakantiedag aanvragen",
    "Ik heb 3 aanvragen ontvangen",
    "Na 2 overstappen ben ik er",
  ])("does not take another compound as the form: %s", (prompt) => {
    expect(missing("0.10", prompt)).toContain("vorm");
  });

  it.each(["controle", "check", "meerkeuze", "test", "toets", "oefen", "quiz", "kennis"])(
    "counts 4 %s-vragen as the form, with and without hyphen",
    (prefix) => {
      expect(missing("0.10", `Geef 4 ${prefix}vragen`)).not.toContain("vorm");
      expect(missing("0.10", `Geef 4 ${prefix}-vragen`)).not.toContain("vorm");
    },
  );

  it.each([
    "waar kan je bij helpen",
    "waar kun je helpen",
    "waar kun je me mee helpen",
    "waar kan je me bij helpen",
    "ik doe de planning, waar kan je bij helpen",
    "ik doe de planning waar kun je me bij helpen en wat niet",
    "test me",
    "test mij",
    "ik ben 2e jaars marketing test me",
    "over veilig ai gebruik, nu test mij",
  ])("sees the task in: %s", (prompt) => {
    expect(missing("0.6", prompt)).not.toContain("taak");
  });

  it.each([
    "ik kan je helpen",
    "ik kan je daar niet bij helpen",
    "we kunnen je helpen met de planning",
    "Hoi",
    "asdf asdf",
    "teamdag",
    "morgen is de test",
  ])("sees no task in: %s", (prompt) => {
    expect(missing("0.6", prompt)).toContain("taak");
  });

  it("still sees the task next to an offer to help", () => {
    expect(missing("0.6", "ik kan je helpen, maar schrijf eerst een mail")).not.toContain("taak");
    expect(missing("0.6", "ik wil je vragen mij te helpen")).not.toContain("taak");
  });

  it("asks “Niet verzinnen” only on the other levels", () => {
    expect(RUBRICS["0.6"]).toEqual(["taak", "context", "controleren"]);
    for (const id of ["0.5", "0.8", "0.9", "1.10"]) expect(RUBRICS[id]).toContain("eerlijk");
  });

  it("does not accept the deliberately vague first prompt of 1.8", () => {
    const level = levels.find((l) => l.id === "1.8")!;
    for (const persona of PERSONAS) {
      expect(missing("1.8", level.yourTurn[persona].prompt)).toEqual(["context", "vorm"]);
    }
  });

  it("finds nothing in two loose words, on every level", () => {
    for (const level of levels) {
      const feedback = review(level.id, "vergadering morgen");
      expect(
        feedback.parts.filter((p) => p.found),
        level.id,
      ).toEqual([]);
      for (const part of feedback.parts) expect(part.tip, level.id).toBeTruthy();
    }
  });

  it("never calls a prompt good when it cannot tell whether it fits the task", () => {
    // Every block of 0.1 is there, but the task was something else entirely.
    const { summary } = review("0.1", "Vat deze berichten samen in 3 punten voor mijn team, met wie wat moet doen.");
    expect(summary).not.toMatch(/mooi|goed/i);
    expect(summary).toContain("Kijk zelf of het bij de opdracht past.");
    // With a part missing it only names what is missing, as the AI path does.
    const offTask = review("0.1", "Wat is de hoofdstad van Frankrijk?").summary;
    expect(offTask).not.toMatch(/mooi|goed/i);
    expect(offTask).toBe("Dit mist nog: je lezer en 3 zinnen.");
  });

  it("counts only what the task asks the assistant for", () => {
    for (const persona of PERSONAS) {
      // "Noem 3 taken" is what the learner lists, not what the answer must hold.
      expect(askedCount(TASKS["0.6"][persona], "Kun je helpen met mijn mail en mijn planning?")).toBeNull();
    }
    expect(askedCount(TASKS["0.2"].kantoor, "Geef 3 dingen waarmee je kunt helpen.")).toEqual({ what: "3 dingen", asked: "yes" });
    expect(askedCount(TASKS["0.check"].kantoor, "Test me.")).toEqual({ what: "5 vragen", asked: "no" });
  });

  it("gives a short verdict that names the number the task asks for", () => {
    const about = "leg uit wat je bent voor iemand op kantoor die nog nooit AI gebruikt heeft";
    expect(review("0.1", `${about}, in 3 zinnen`).summary).toBe("Alles zit erin, ook je 3 zinnen. Kijk zelf of het bij de opdracht past.");
    expect(review("0.1", `${about}, in drie zinnen`).summary).toContain("ook je 3 zinnen");
    expect(review("0.1", about).summary).toBe("Vraag ook nog om 3 zinnen. Kijk zelf of het bij de opdracht past.");
    // The number is there for something else: claim nothing either way.
    expect(review("0.1", `${about}, in 3 punten`).summary).toBe("Alles zit erin. Kijk zelf of het bij de opdracht past.");
    expect(review("0.3", "Schrijf een mail aan mijn team over de planning.").summary).toBe(
      "Alles zit erin. Kijk zelf of het bij de opdracht past.",
    );
  });

  it("names what is missing", () => {
    expect(missing("1.5", "Schrijf een mail over de nieuwe werktijden.")).toEqual(["lezer", "toon"]);
    expect(missing("1.5", "Schrijf een vriendelijke mail aan een klant over de nieuwe werktijden.")).toEqual([]);
    expect(review("1.5", "Schrijf een mail over de nieuwe werktijden.").summary).toBe(
      "Dit mist nog: je lezer en de toon.",
    );
    expect(missing("1.6", "Schrijf een weekbericht over drie dingen.")).toEqual(["voorbeeld", "overnemen"]);
    expect(missing("1.9", "Vat deze tekst samen in 5 punten.")).toEqual(["bron"]);
  });

  it("points out blanks and data that may not belong there, without forbidding", () => {
    expect(review("1.2", "Vat deze tekst over [onderwerp] voor mij samen.").warnings[0]).toContain("[onderwerp]");
    const data = review("1.2", "Mail jan@voorbeeld.nl dat het overleg morgen niet doorgaat.").warnings;
    expect(data).toHaveLength(1);
    expect(data[0]).toContain("mag het");
    expect(review("1.2", "Vat deze tekst samen in drie punten voor mij.").warnings).toEqual([]);
  });

  it("is reachable through the PromptCoach interface", async () => {
    const input = { levelId: "0.1", persona: "student" as const, prompt: "Leg uit wat jij bent aan een student." };
    await expect(getCoach().review(input)).resolves.toEqual(reviewLocally(input));
    await expect(getCoach().review({ ...input, levelId: "7.7" })).rejects.toThrow("No rubric");
  });
});

describe("points from the ui review", () => {
  const found = (levelId: string, prompt: string, id: string) =>
    reviewLocally({ levelId, persona: "kantoor", prompt }).parts.find((p) => p.id === id)?.found;

  it("sees a source asked for in everyday words", () => {
    expect(found("1.9", "vat het verslag samen en zet bij elk punt de zin uit het verslag waar je het vandaan hebt", "bron")).toBe(true);
  });

  it("sees what the reader has to do as the goal", () => {
    expect(found("1.3", "Schrijf een mail aan de leverancier. Ze moeten vandaag nog iemand sturen.", "doel")).toBe(true);
  });

  it("does not ask to fill in a place for pasted material", () => {
    const warned = (prompt: string) => reviewLocally({ levelId: "1.2", persona: "kantoor", prompt }).warnings.length;
    expect(warned("Vat deze mail samen: [mail van de klant]")).toBe(0);
    expect(warned("Leg [onderwerp] uit in 3 zinnen")).toBe(1);
  });
});

describe("part colours", () => {
  it("gives every prompt part a .part-<id> colour rule in globals.css", () => {
    const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
    const withoutRule = Object.keys(PARTS).filter((id) => !new RegExp(`\\.part-${id}\\b`).test(css));
    expect(withoutRule).toEqual([]);
  });
});

describe("a lone word is no task, and korting is no short form", () => {
  it.each(["Hoi?", "teamdag?"])("sees no task in a lone word before a question mark: %s", (prompt) => {
    expect(missing("0.6", prompt)).toContain("taak");
  });

  it.each(["Hoe laat?", "Wat mag ik delen?"])("keeps the task of a question of two words or more: %s", (prompt) => {
    expect(missing("0.6", prompt)).not.toContain("taak");
  });

  it.each(["Wat is Claude 3.5?", "Is de vergadering om 9:30?", "Hoe werkt chatgpt.com?"])(
    "keeps the task of a question with a dot or colon inside a word: %s",
    (prompt) => {
      expect(missing("0.6", prompt)).not.toContain("taak");
    },
  );

  it.each(["Hoi ??", "Hoi ?!"])("sees no task in a lone word before loose marks: %s", (prompt) => {
    expect(missing("0.6", prompt)).toContain("taak");
  });

  it.each(["kort", "korte", "kort antwoord"])("counts %s as the short form", (prompt) => {
    expect(missing("0.10", prompt)).not.toContain("vorm");
  });

  it.each(["Mail de klant over de korting", "Geef de korting in de kortingscode", "Noem alle kortingen"])(
    "does not count korting or kortingen as the short form: %s",
    (prompt) => {
      expect(missing("0.10", prompt)).toContain("vorm");
    },
  );

  it.each(["korter", "kortere", "kortst", "kortste", "Maak het korter", "Houd het kortste antwoord"])(
    "counts the comparative and superlative %s as the short form",
    (prompt) => {
      expect(missing("0.10", prompt)).not.toContain("vorm");
    },
  );

  it.each(["Mail de klant over de korting", "Geef de korting in de kortingscode", "Noem alle kortingen"])(
    "does not count korting or kortingen as the tone: %s",
    (prompt) => {
      expect(review("1.5", prompt).parts.find((p) => p.id === "toon")?.found ?? false).toBe(false);
    },
  );
});
