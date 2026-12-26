import { describe, expect, it } from "vitest";
import { levels } from "@/content/levels";
import { EXAMPLES, TASKS } from "@/content/tasks";
import { PERSONAS } from "@/content/types";
import { buildMessages, parseFeedback } from "./cloudflare";
import { ALL_THERE, askedCount, BLANKS_LEFT, reviewLocally } from "./local";
import { marks, shownQuote } from "./quote";
import { clearRequest, RUBRICS } from "./rubric";
import { OFF_TASK } from "./types";

type Answer = { id: string; found: boolean; quote?: string; tip?: string };

/** The app's feedback on what the model answered. */
const judged = (levelId: string, prompt: string, summary: string, parts: Answer[]) =>
  parseFeedback(JSON.stringify({ summary, parts, warnings: [] }), { levelId, persona: "kantoor", prompt });
const yes = (id: string, quote?: string): Answer => ({ id, found: true, quote });
const no = (id: string, tip?: string): Answer => ({ id, found: false, tip });

const local = (levelId: string, prompt: string) => reviewLocally({ levelId, persona: "kantoor", prompt });
const part = (levelId: string, prompt: string, id: string) => local(levelId, prompt).parts.find((p) => p.id === id)!;

const strong = "Sterke prompt! Alles zit erin.";
const otherTask = "Dit past nog niet bij de opdracht. Kijk nog eens wat er gevraagd wordt.";

describe("1. the heading when all is there", () => {
  const prompt =
    "Ik doe elke week de planning, de facturen en de mail van klanten. Waarmee kun je mij per taak helpen, en wat moet ik zelf controleren?";
  const parts = [yes("taak"), yes("context"), yes("controleren")];

  it("is fixed, never the model's text", () => {
    const summary = "Je geeft duidelijk je werkzaamheden en vraagt om hulp en controlepunten.";
    expect(judged("0.6", prompt, summary, parts).summary).toBe(strong);
  });

  it("is softer when the model still asks for something", () => {
    const summary = "Dit is een goede start, maar je moet nog 3 specifieke taken uit je week noemen.";
    expect(judged("0.6", prompt, summary, parts).summary).toBe("Goed gedaan! Alles zit erin.");
  });

  it("keeps saying that Dutch is not a must", () => {
    const english = "I do the planning, the invoices and the mail every week. What can you help with, and what should I check?";
    const summary = "Sterke prompt! Nederlands typen is ook prima, maar niet hoeft.";
    expect(judged("0.6", english, summary, parts).summary).toBe(`${strong} Nederlands typen is ook prima, maar hoeft niet.`);
  });
});

describe("2. another task", () => {
  const off = "Dit past nog niet bij de opdracht: vraag om een korte mail.";

  it("has a fixed short heading and the assignment as tip for the task", () => {
    const feedback = judged("1.3", "Geef me een recept voor lasagne", off, [yes("taak"), no("context"), no("doel")]);
    expect(feedback.summary).toBe(otherTask);
    expect(feedback.summary.startsWith(OFF_TASK)).toBe(true);
    expect(feedback.parts[0]).toEqual({ id: "taak", label: "Taak", found: false, tip: `De opdracht was: ${TASKS["1.3"].kantoor}` });
  });

  it("is an incomplete prompt when nothing is asked and another part is there", () => {
    const prompt = "Ik geef maandag een presentatie aan mijn team over het nieuwe declaratiesysteem, in ongeveer 5 dia's.";
    const feedback = judged("1.4", prompt, "Dit past nog niet bij de opdracht: je mist een taak en een vorm.", [
      no("taak", "Vraag om uitleg."),
      yes("context"),
      yes("vorm"),
    ]);
    expect(feedback.summary).toBe("Goed begin. Dit mist nog: wat de assistent moet doen.");
    expect(feedback.parts[0].tip).toBe("Vraag om uitleg.");
  });

  it("leaves what the model reads unchanged", () => {
    const [system] = buildMessages({ levelId: "1.3", persona: "kantoor", prompt: "x" }, "d");
    expect(system.content).toContain('begin de summary dan met "Dit past nog niet bij de opdracht:" en zeg');
  });
});

describe("3. no loose punctuation around a quote", () => {
  const prompt = "Geef me maximaal 5 punten, elk op één regel. Ik lees het voor in een overleg.";

  it("strips a leading comma from the model's quote", () => {
    const feedback = judged("1.10", prompt, "Goed.", [yes("taak"), no("context"), yes("vorm", ", elk op één regel"), no("eerlijk")]);
    expect(feedback.parts[2].quote).toBe("elk op één regel");
  });

  it("strips a trailing colon and keeps a question mark", () => {
    const text = "Dit is mijn vraag: wat moet ik zelf controleren?";
    const feedback = judged("0.6", text, "Goed.", [yes("taak", "wat moet ik zelf controleren?"), yes("context", "Dit is mijn vraag:"), yes("controleren")]);
    expect(feedback.parts.map((p) => p.quote)).toEqual(["wat moet ik zelf controleren?", "Dit is mijn vraag", undefined]);
  });
});

describe("4. a part that is only a blank", () => {
  it("is not found, with a tip to fill it in", () => {
    const prompt = "Schrijf een korte mail aan [ontvanger] over [onderwerp]. De lezer moet [actie].";
    const feedback = judged("1.3", prompt, "Goed.", [
      yes("taak", "Schrijf een korte mail aan [ontvanger] over [onderwerp]"),
      no("context"),
      yes("doel", "De lezer moet [actie]"),
    ]);
    expect(feedback.parts[2]).toEqual({ id: "doel", label: "Doel", found: false, tip: "Vul [actie] nog in." });
    expect(feedback.parts[0].found).toBe(true);
  });

  it("stays found when the rest of the quote does the part", () => {
    const prompt = "Leg [onderwerp] uit in 3 zinnen";
    const feedback = judged("1.4", prompt, "Goed.", [yes("taak", prompt), no("context"), yes("vorm", "uit in 3 zinnen")]);
    expect(feedback.parts[2]).toMatchObject({ found: true, quote: "uit in 3 zinnen" });
    const whole = judged("1.4", prompt, "Goed.", [yes("taak", prompt), no("context"), yes("vorm", prompt)]);
    expect(whole.parts[2].found).toBe(true);
  });
});

describe("5. what context means in 0.6", () => {
  const system = (levelId: string) => buildMessages({ levelId, persona: "kantoor", prompt: "x" }, "d")[0].content;

  it("says it in 0.6 only", () => {
    expect(system("0.6")).toContain('"Context" is hier de taken uit de week van de leerling: genoemde taken zijn genoeg');
    expect(system("0.6")).toContain("niet om taken die de assistent voorstelt");
    expect(system("0.5")).not.toContain("is hier de taken");
  });
});

describe("6. curly quotation marks", () => {
  it("in the model's tips", () => {
    const feedback = judged("1.2", "Het verslag van vorige week", "Goed.", [
      yes("zin"),
      no("taak", "Begin met 'schrijf een mail' of \"leg uit\"."),
    ]);
    expect(feedback.parts[1].tip).toBe("Begin met “schrijf een mail” of “leg uit”.");
  });

  it("in the fixed tips", () => {
    expect(part("0.9", "vergadering morgen", "eerlijk").tip).toBe(
      "Voeg toe: “Verzin niets. Zeg het als je iets niet weet of niet zeker bent.”",
    );
  });
});

describe("7. the heading for missing parts", () => {
  it("is plain for one and for several", () => {
    const prompt = "Vraag om een mail";
    expect(judged("1.3", prompt, "Goed.", [yes("taak"), yes("context"), no("doel")]).summary).toBe("Goed begin. Dit mist nog: wat de lezer moet doen of weten.");
    expect(judged("1.3", prompt, "Goed.", [yes("taak"), no("context"), no("doel")]).summary).toBe(
      "Goed begin. Dit mist nog: je context en wat de lezer moet doen of weten.",
    );
  });
});

describe("8. the learner's own job is no task", () => {
  it.each([
    "Ik moet mijn team uitleggen hoe het werkt",
    "Ik moet mijn team uitleggen hoe je een klacht registreert, in een kort lijstje van 5 punten.",
    "Ik ga mijn collega's uitleggen hoe het werkt",
  ])("%s", (prompt) => expect(part("1.4", prompt, "taak").found).toBe(false));

  it.each([
    "Ik wil dat je uitlegt hoe het werkt",
    "ik zoek een mail",
    "Ik moet mijn team iets uitleggen, kun je helpen",
    "Ik moet morgen presenteren kun je dit samenvatten",
    "ik wil je vragen mij te helpen",
  ])("but %s asks something", (prompt) => expect(part("1.4", prompt, "taak").found).toBe(true));
});

describe("9. points of the own check (hand10)", () => {
  it("33: a short question is a whole sentence", () => {
    expect(part("0.1", "wat ben jij", "zin").found).toBe(true);
  });

  it.each([
    [
      "Schrijf drie zinnen over wat je bent en wat je kunt. Mijn buurman van de boekhouding gaat het lezen, hij heeft nog nooit AI gebruikt.",
      "Schrijf drie zinnen over wat je bent en wat je kunt",
    ],
    [
      "Mijn leidinggevende snapt niks van AI. Vertel haar in drie simpele zinnen wat een AI-assistent is en geef een voorbeeld van kantoor.",
      "Vertel haar in drie simpele zinnen wat een AI-assistent is en geef een voorbeeld van kantoor",
    ],
  ])("54: the task runs on over “en”: %s", (prompt, task) => {
    expect(part("0.1", prompt, "taak").quote).toBe(task);
  });

  it("55: where the reader works belongs to the reader", () => {
    const prompt =
      "Ik wil dat je onze nieuwe stagiair op de administratie in max 3 zinnen vertelt wat een AI assistent is en waar hij je voor kan gebruiken";
    expect(part("0.1", prompt, "lezer").quote).toBe("onze nieuwe stagiair op de administratie");
  });

  it("59: the task keeps what he gets out of it", () => {
    const prompt =
      "Een collega van me heeft nog nooit AI gebruikt en vindt het maar eng. Kan je in 3 korte zinnen aan hem vertellen wat je bent en wat hij aan je heeft op kantoor?";
    expect(part("0.1", prompt, "taak").quote).toBe(
      "Kan je in 3 korte zinnen aan hem vertellen wat je bent en wat hij aan je heeft op kantoor",
    );
  });

  it("60: only the father is the reader", () => {
    const prompt =
      "Hoi, ik wil graag weten wat jij nou eigenlijk bent. Hou het op 3 zinnen en doe alsof je het aan mijn vader vertelt, die zit op kantoor en heeft nog nooit iets met AI gedaan";
    expect(part("0.1", prompt, "lezer").quote).toBe("aan mijn vader");
  });

  it("63: who you go to the market with is no reader", () => {
    expect(part("0.1", "Morgen ga ik met mijn zus naar de markt, hopelijk regent het niet", "lezer").found).toBe(false);
  });

  it.each([
    [
      "Ik moet aan de dames van de receptie laten zien wat AI is, ze hebben er nog nooit mee gewerkt. Schrijf een stukje van 3 zinnen waarin je jezelf voorstelt, zonder moeilijke woorden",
      "aan de dames van de receptie",
    ],
    [
      "Kan je een stukje van 3 zinnen maken over wat een AI-assistent is? Het komt in de nieuwsbrief voor het team van de klantenservice, die hebben er nog nooit mee gewerkt.",
      "voor het team van de klantenservice",
    ],
    [
      "Wil je in max 3 zinnen uitleggen wat je precies bent? Schrijf het voor de man van de postkamer, die heeft nog nooit een chatbot gebruikt",
      "voor de man van de postkamer",
    ],
  ])("66: the whole reader: %s", (prompt, reader) => {
    expect(part("0.1", prompt, "lezer").quote).toBe(reader);
  });

  const porter =
    "Onze conciërge werkt al 30 jaar met pen en papier en AI kent ie alleen van het nieuws. Leg hem in drie zinnen uit wat jij voor iets bent en hou het simpel";

  it("67: a caretaker or secretary is a reader", () => {
    expect(part("0.1", porter, "lezer").quote).toBe("Onze conciërge");
    const other = "De nieuwe secretaresse bij ons weet nog niks van AI. Kun je haar in 3 makkelijke zinnen vertellen wat jij bent?";
    expect(part("0.1", other, "lezer").quote).toBe("De nieuwe secretaresse");
  });

  it("68: the task does not stop halfway the question", () => {
    expect(part("0.1", porter, "taak").quote).toBe("Leg hem in drie zinnen uit wat jij voor iets bent");
  });

  it("“maken voor klant weet niet hoe” is no clear task", () => {
    expect(part("1.3", "maken voor klant weet niet hoe", "taak").found).toBe(false);
  });

  it("the sloppy question of 0.6 is a task", () => {
    expect(part("0.6", "mails, planning, notulen wat kan jij doen en wat ik", "taak").found).toBe(true);
  });
});

describe("10. a limit is form, not task", () => {
  const prompt =
    "Ik moet dit uitleggen aan mijn team: hoe je een klacht registreert. Geef me maximaal 5 punten, elk op één regel. Ik lees het voor in een overleg.";

  it("moves it from the model's task quote to the form", () => {
    const feedback = judged("1.4", prompt, "Sterke prompt.", [
      yes("taak", "Geef me maximaal 5 punten"),
      yes("context", "Ik moet dit uitleggen aan mijn team"),
      yes("vorm", ", elk op één regel"),
    ]);
    expect(feedback.parts[0].quote).toBe("Geef me");
    expect(feedback.parts[2].quote).toBe("maximaal 5 punten, elk op één regel");
  });

  it("leaves a form quoted elsewhere as it is", () => {
    const text = "Als tabel graag. Geef me maximaal 5 punten";
    const feedback = judged("1.4", text, "Goed.", [yes("taak", "Geef me maximaal 5 punten"), no("context"), yes("vorm", "Als tabel")]);
    expect(feedback.parts.map((p) => p.quote)).toEqual(["Geef me", undefined, "Als tabel"]);
  });

  it("keeps a task that would be one word without it", () => {
    const short = "Geef maximaal 3 tips die daarbij passen";
    const feedback = judged("1.10", short, "Goed.", [yes("taak", "Geef maximaal 3 tips"), no("context"), yes("vorm"), no("eerlijk")]);
    expect(feedback.parts[0].quote).toBe("Geef maximaal 3 tips");
  });

  it("shows it as form in the simple check too", () => {
    const found = local("1.4", prompt).parts.filter((p) => p.found);
    const pieces = marks(prompt, found);
    expect(shownQuote(pieces, found.find((p) => p.id === "taak")!)).toBe("Geef me");
    expect(shownQuote(pieces, found.find((p) => p.id === "vorm")!)).toBe("maximaal 5 punten");
  });
});

describe("11. what asks nothing", () => {
  it.each(["Als het druk is, kun je weinig doen", "begrijp je wel?"])("%s", (prompt) => {
    expect(clearRequest(prompt)).toBe(false);
  });

  it.each(["Als het kan, kun je mij helpen met mijn planning", "Kun je niet even helpen?", "begrijp je wat ik bedoel?"])(
    "but %s does",
    (prompt) => expect(clearRequest(prompt)).toBe(true),
  );
});

describe("12. a short heading from the simple check", () => {
  it("names the missing parts and the number in one list", () => {
    expect(local("0.1", "leg uit wat jij bent").summary).toBe("Dit mist nog: je lezer en 3 zinnen.");
    expect(local("1.3", "vergadering morgen maar verder niks").summary).toBe(
      "Dit mist nog: wat de assistent moet doen, je context en wat de lezer moet doen of weten.",
    );
    expect(local("1.4", "Geef me een tabel").summary).toBe("Dit mist nog: je context.");
  });
});

/** Every part of the level ticked, each with the quote given for it. */
const allYes = (levelId: string, quotes: Record<string, string> = {}) => RUBRICS[levelId].map((id) => yes(id, quotes[id]));

describe("13. a wish is not asking nothing", () => {
  const off = "Dit past nog niet bij de opdracht: vraag om een korte mail.";

  it.each([
    "Ik wil graag een recept voor lasagne voor mijn gezin",
    "Ik zoek een leuk cadeau voor mijn collega",
    "Graag een gedicht over mijn kat",
    "Ik ben benieuwd naar een lasagnerecept voor mijn team",
    "Ik heb een lasagnerecept voor mijn gezin nodig",
  ])("keeps the off-task heading: %s", (prompt) => {
    const feedback = judged("1.3", prompt, off, [yes("taak"), yes("context"), no("doel")]);
    expect(feedback.summary).toBe(otherTask);
    expect(feedback.parts[0]).toEqual({ id: "taak", label: "Taak", found: false, tip: `De opdracht was: ${TASKS["1.3"].kantoor}` });
  });

  it("does not count whole sentences as the other part", () => {
    const prompt = "De zon schijnt vandaag heel mooi boven de stad";
    expect(judged("1.2", prompt, off, [yes("zin"), no("taak")]).summary).toBe(otherTask);
  });

  it("still calls the learner's own job incomplete", () => {
    const prompt = "Ik moet mijn team uitleggen hoe je een klacht registreert, in een kort lijstje van 5 punten";
    const feedback = judged("1.4", prompt, off, [no("taak"), yes("context"), yes("vorm")]);
    expect(feedback.summary).toBe("Goed begin. Dit mist nog: wat de assistent moet doen.");
  });
});

describe("14. a blank inside a whole sentence keeps the tick", () => {
  it.each([
    [
      "1.3",
      "Schrijf een mail aan de klant. Het gaat over de verbouwing van [locatie]. Hij moet bevestigen.",
      { taak: "Schrijf een mail aan de klant", context: "Het gaat over de verbouwing van [locatie]", doel: "Hij moet bevestigen" },
    ],
    [
      "1.3",
      "Mail de klant over de levering. De klant kan dan op tijd iemand klaarzetten op [datum].",
      {
        taak: "Mail de klant over de levering",
        context: "over de levering",
        doel: "De klant kan dan op tijd iemand klaarzetten op [datum]",
      },
    ],
    [
      "1.3",
      "Stuur [naam] een bericht dat de vergadering vrijdag niet doorgaat, ze moet een nieuwe datum kiezen",
      {
        taak: "Stuur [naam] een bericht dat de vergadering vrijdag niet doorgaat",
        context: "de vergadering vrijdag niet doorgaat",
        doel: "ze moet een nieuwe datum kiezen",
      },
    ],
    [
      "0.6",
      "Mijn taken: facturen boeken bij [bedrijf], de telefoon en de agenda. Waar kun je helpen en wat moet ik zelf controleren?",
      {
        taak: "Waar kun je helpen",
        context: "Mijn taken: facturen boeken bij [bedrijf], de telefoon en de agenda",
        controleren: "wat moet ik zelf controleren?",
      },
    ],
    [
      "0.2",
      "Als receptioniste bij [bedrijf] neem ik de telefoon aan. Geef 3 dingen waarmee je kunt helpen.",
      { taak: "Geef 3 dingen waarmee je kunt helpen", context: "Als receptioniste bij [bedrijf] neem ik de telefoon aan", vorm: "3 dingen" },
    ],
    [
      "1.3",
      "Write a short email to [name] that the meeting moved, so they can plan",
      { taak: "Write a short email to [name] that the meeting moved", context: "the meeting moved", doel: "so they can plan" },
    ],
  ])("%s: %s", (levelId, prompt, quotes) => {
    const feedback = judged(levelId, prompt, "Sterke prompt.", allYes(levelId, quotes));
    expect(feedback.parts.filter((p) => !p.found)).toEqual([]);
    expect(feedback.summary).toBe("Goede opzet! Vul de lege plekken nog in.");
  });
});

describe("15. a wish or a need is no own job", () => {
  it.each([
    "Ik werk op de HR afdeling. Ik wil graag 3 dingen horen waarmee jij mij kunt helpen",
    "Ik werk als assistent. Ik wil u vragen mij met 3 dingen te helpen",
    "Ik ben planner en ik wil van de assistent 3 dingen horen waarmee hij kan helpen",
    "Ik ga mijn team uitleggen wat AI is en heb een korte uitleg nodig in 5 punten",
  ])("%s", (prompt) => expect(part("0.2", prompt, "taak").found).toBe(true));

  it("but what you give yourself is no task", () => {
    expect(part("0.2", "Ik geef maandag een training over mails schrijven", "taak").found).toBe(false);
  });
});

describe("16. a request with a no-word", () => {
  it.each([
    "Kun je geen moeilijke woorden gebruiken als je AI uitlegt aan mijn team in 5 punten",
    "Kun je niks verzinnen, en de berichten van mijn team in 5 punten samenvatten",
  ])("%s", (prompt) => expect(clearRequest(prompt)).toBe(true));

  it("but a statement is not", () => {
    expect(clearRequest("Als het druk is, kun je weinig doen")).toBe(false);
  });
});

describe("17. who you share it with is a reader", () => {
  it.each([
    "Leg in 3 zinnen uit wat jij bent, ik deel het met mijn oma",
    "Schrijf een uitleg van 3 zinnen die ik kan delen met mijn moeder",
  ])("%s", (prompt) => expect(part("0.1", prompt, "lezer").found).toBe(true));
});

describe("18. no bullet in front of a quote", () => {
  it.each(["• ", "* ", "- ", "•"])("“%s”", (bullet) => {
    const prompt = `${bullet}Schrijf een mail aan de klant.`;
    const feedback = judged("1.3", prompt, "Goed.", [yes("taak", prompt), no("context"), no("doel")]);
    expect(feedback.parts[0].quote).toBe("Schrijf een mail aan de klant.");
  });

  it("keeps a closing exclamation mark", () => {
    const feedback = judged("1.3", "Schrijf een mail!", "Goed.", [yes("taak", "Schrijf een mail!"), no("context"), no("doel")]);
    expect(feedback.parts[0].quote).toBe("Schrijf een mail!");
  });
});

describe("19. no dangling word after moving a limit", () => {
  const moved = (prompt: string) =>
    judged("1.4", prompt, "Goed.", [yes("taak", prompt), no("context"), yes("vorm", "max 5 zinnen")]).parts;

  it("cuts “in”", () => {
    const parts = moved("Leg AI uit aan mijn team in max 5 zinnen");
    expect(parts[0].quote).toBe("Leg AI uit aan mijn team");
    expect(parts[2].quote).toBe("max 5 zinnen");
  });

  it("leaves the task when too little would remain", () => {
    expect(moved("Leg uit in max 5 zinnen")[0].quote).toBe("Leg uit in max 5 zinnen");
  });
});

describe("20. “alsof ik … aan de computer” is the reader", () => {
  it("quotes it whole", () => {
    const prompt = "Leg in 3 zinnen uit wat je bent alsof ik nog nooit aan de computer heb gezeten";
    expect(part("0.1", prompt, "lezer").quote).toBe("alsof ik nog nooit aan de computer heb gezeten");
  });
});

describe("21. when the Dutch remark is added", () => {
  const prompt = "What can you help me with? I do the planning and the invoices.";
  const summary = (model: string) => judged("0.2", prompt, model, allYes("0.2")).summary;

  it.each([
    "Sterke prompt! Fijn dat je in het Nederlands typt.",
    "Sterke prompt! Fijn dat je ook goed in het Nederlands typt.",
    "Sterke prompt! Nederlands typen is ook prima.",
  ])("not for: %s", (model) => expect(summary(model)).not.toContain("hoeft niet"));

  it.each([
    "Sterke prompt! Nederlands typen is niet nodig.",
    "Sterke prompt! Nederlands mag, maar je mag ook in het Engels typen.",
    "Sterke prompt! In het Nederlands typen hoeft niet.",
  ])("but for: %s", (model) => expect(summary(model)).toBe(`${strong} Nederlands typen is ook prima, maar hoeft niet.`));
});

describe("22. another task in 0.8, which has no task part", () => {
  const off = "Dit past nog niet bij de opdracht: vraag om een tekst over je rol.";

  it("names the assignment in the heading when everything is ticked", () => {
    const feedback = judged("0.8", "Kun je 3 tips geven voor mijn team? Verzin niets.", off, allYes("0.8"));
    expect(feedback.summary).toBe(`Dit past nog niet bij de opdracht. De opdracht was: ${TASKS["0.8"].kantoor}`);
  });
});

describe("23. another task in every level without a task part", () => {
  const off = "Dit past nog niet bij de opdracht: vraag om een tekst over je rol.";

  it.each(["0.8", "1.1"])("names the assignment in the heading in %s when everything is ticked", (levelId) => {
    const feedback = judged(levelId, "Kun je 3 tips geven voor mijn team? Verzin niets.", off, allYes(levelId));
    expect(feedback.summary).toBe(`Dit past nog niet bij de opdracht. De opdracht was: ${TASKS[levelId].kantoor}`);
  });

  it("keeps the plain heading in a level with a task part", () => {
    const feedback = judged("1.3", "Geef me een recept voor lasagne", off, allYes("1.3"));
    expect(feedback.summary).toBe(otherTask);
  });
});

describe("24. “stuur” is an instruction", () => {
  it("keeps the task when the model found it and quoted exactly that", () => {
    const prompt = "Stuur Sanne een bericht dat het overleg later begint.";
    const feedback = judged("1.3", prompt, "Sterke prompt.", [yes("taak", "Stuur Sanne een bericht"), yes("context"), yes("doel")]);
    expect(feedback.parts.find((p) => p.id === "taak")).toEqual({
      id: "taak",
      label: "Taak",
      found: true,
      quote: "Stuur Sanne een bericht",
    });
  });

  it("finds the task by the word rules when the model missed it", () => {
    const prompt = "Stuur Sanne een bericht dat het overleg later begint.";
    expect(part("1.3", prompt, "taak").found).toBe(true);
    const feedback = judged("1.3", prompt, "Sterke prompt.", [no("taak"), yes("context"), yes("doel")]);
    expect(feedback.parts.find((p) => p.id === "taak")?.found).toBe(true);
  });

  it("does not count “ik stuur” as a task", () => {
    expect(part("1.3", "Ik stuur Sanne elke week de planning van het team.", "taak").found).toBe(false);
  });

  it("does not count “het stuur” as a task", () => {
    expect(part("1.3", "Het stuur van mijn fiets zit los bij de verkoper.", "taak").found).toBe(false);
  });
});

describe("25. “graag” after a form or a tone is no wish", () => {
  const off = "Dit past nog niet bij de opdracht: vraag om een korte mail.";

  it.each([
    ["1.4", "Ik moet mijn team uitleggen hoe je een klacht registreert, in 5 punten graag", "wat de assistent moet doen"],
    ["1.4", "Ik geef maandag uitleg aan mijn team over het declaratiesysteem, graag in 5 punten", "wat de assistent moet doen"],
    ["1.3", "Ik moet de klant mailen dat de levering later komt, kort en vriendelijk graag", "wat de assistent moet doen en wat de lezer moet doen of weten"],
  ])("%s: %s", (levelId, prompt, missing) => {
    const last = levelId === "1.4" ? yes("vorm") : no("doel");
    const feedback = judged(levelId, prompt, off, [no("taak"), yes("context"), last]);
    expect(feedback.summary).toBe(`Goed begin. Dit mist nog: ${missing}.`);
  });

  it.each([
    "Hoi, graag een gedicht over mijn kat",
    "Mijn kat is jarig. Graag een gedicht",
    "Voor mijn gezin zou ik graag een recept voor lasagne",
  ])("but it is one here: %s", (prompt) => {
    expect(judged("1.3", prompt, off, [yes("taak"), yes("context"), no("doel")]).summary).toBe(otherTask);
  });
});

describe("26. a person after “met” is a reader only after sharing or talking", () => {
  it.each([
    "Ik heb ruzie met mijn buurman, leg in 3 zinnen uit wat jij bent",
    "Ik woon met mijn partner in Utrecht. Leg in 3 zinnen uit wat jij bent",
    "Ik heb ruzie met mijn nieuwe collega, leg in 3 zinnen uit wat jij bent",
    "Ik heb ruzie met mijn buurman die naast ons woont, leg uit wat jij bent",
  ])("no reader: %s", (prompt) => expect(part("0.1", prompt, "lezer").found).toBe(false));

  it.each([
    ["Leg in 3 zinnen uit wat je bent, ik deel het met mijn oma", "mijn oma"],
    ["Schrijf 3 zinnen over wat jij bent, die ga ik bespreken met mijn team", "mijn team"],
    ["Leg in 3 zinnen uit wat jij bent, ik praat er morgen met een nieuwe collega over", "een nieuwe collega"],
  ])("a reader: %s", (prompt, reader) => expect(part("0.1", prompt, "lezer").quote).toBe(reader));
});

describe("27. “stuur” counts only where an instruction starts", () => {
  it("not at the end of the learner's own clause", () => {
    expect(part("1.3", "Voordat ik de offerte stuur moet mijn baas ernaar kijken", "taak").found).toBe(false);
  });

  it("at the start", () => {
    expect(part("1.3", "Stuur Sanne een bericht dat het overleg later begint.", "taak").found).toBe(true);
  });
});

describe("28. “kun je niks” after a comma only says how things are", () => {
  it.each(["Door de storing op kantoor, kun je weinig doen", "Met al die vergaderingen, kun je niks afmaken"])(
    "%s",
    (prompt) => expect(clearRequest(prompt)).toBe(false),
  );

  it.each([
    "Kun je niks verzinnen, en de berichten van mijn team in 5 punten samenvatten",
    "Hoi, kun je niks verzinnen als je mijn team uitlegt wat AI is",
    "Met al die vergaderingen, kun je niks voor me samenvatten?",
  ])("but %s asks something", (prompt) => expect(clearRequest(prompt)).toBe(true));
});

const blanksLeft = "Goede opzet! Vul de lege plekken nog in.";

describe("29. blanks in the simple check", () => {
  it.each([
    ["1.4", "Leg uit wat onze [onderwerp] is voor mijn team, in 3 punten"],
    ["1.3", "Schrijf een mail aan de klant over onze verbouwing van [locatie]. Ik wil dat hij bevestigt."],
  ])("has the AI path's heading when all is there, %s: %s", (levelId, prompt) => {
    const feedback = local(levelId, prompt);
    expect(feedback.parts.filter((p) => !p.found)).toEqual([]);
    expect(feedback.summary).toBe(blanksLeft);
    expect(judged(levelId, prompt, "Goed.", allYes(levelId)).summary).toBe(blanksLeft);
  });

  it("does not find a part that is only the blanks", () => {
    const prompt =
      "Dit doe ik deze week: [taak 1], [taak 2], [taak 3]. Waarmee kun je mij per taak helpen, en wat moet ik zelf controleren?";
    expect(part("0.6", prompt, "context")).toEqual({ id: "context", label: "Context", found: false, tip: "Vul [taak 1] nog in." });
    expect(local("0.6", prompt).summary).toBe("Dit mist nog: je context.");
  });

  it("also when the word rules stop inside the blank", () => {
    const prompt = "Schrijf een mail aan [ontvanger] over de nieuwe werktijden, kort en vriendelijk.";
    expect(part("1.5", prompt, "lezer")).toEqual({ id: "lezer", label: "Lezer", found: false, tip: "Vul [ontvanger] nog in." });
  });

  it("keeps material behind a colon that is a place to paste", () => {
    const prompt = "Wie vraagt wat: [mail van de klant]. Kun je dat op een rij zetten?";
    expect(part("0.4", prompt, "context").found).toBe(true);
  });
});

describe("30. a whole sentence is not “hele zinnen” missing", () => {
  const zin = (prompt: string) =>
    judged("0.1", prompt, "Goed.", [no("zin", "Schrijf in hele zinnen."), yes("taak"), no("lezer")]).parts[0];

  it.each(["leg uit wat jij bent", "Kun je uitleggen wat AI is", "vertel mij eens wat jij bent"])("finds it, no quote: %s", (prompt) => {
    expect(zin(prompt)).toEqual({ id: "zin", label: "Hele zinnen", found: true });
  });

  it.each(["checklist ai voor werk", "mails planning notulen hulp", "checklist ai voor werk?", "leg uit AI"])(
    "but not for loose words: %s",
    (prompt) => expect(zin(prompt).found).toBe(false),
  );
});

describe("31. the name of the task part", () => {
  it("says what it is, also next to the tasks the learner lists", () => {
    const prompt = "ik moet mails beantwoorden, notulen uitwerken en een rooster maken";
    const feedback = judged("0.6", prompt, "Goed.", [no("taak"), yes("context"), no("controleren")]);
    expect(feedback.summary).toBe("Goed begin. Dit mist nog: wat de assistent moet doen en wat je zelf moet controleren.");
  });
});

describe("32. the simple check names what is missing as the AI path does", () => {
  it("in the same sentence", () => {
    const prompt = "Schrijf een mail aan mijn team over de planning.";
    expect(local("1.3", prompt).summary).toBe("Dit mist nog: wat de lezer moet doen of weten.");
    // Only the simple check leaves out "Goed begin." (it cannot judge the subject); the names are the same.
    expect(local("1.3", prompt).summary).toBe(
      judged("1.3", prompt, "Goed.", [yes("taak"), yes("context"), no("doel")]).summary.replace("Goed begin. ", ""),
    );
  });

  it("still asks to look at the task when all is there", () => {
    const prompt = "Schrijf een mail aan mijn team over de planning.";
    expect(local("0.3", prompt).summary).toBe("Alles zit erin. Kijk zelf of het bij de opdracht past.");
  });
});

describe("33. a reason is no goal, and a word is not cut", () => {
  const mail =
    "Schrijf een mail aan mijn collega's dat het overleg verplaatst is omdat de zaal bezet is. Vraag ze om voor maandag te laten weten of ze kunnen.";

  it("takes what the reader is asked as the goal", () => {
    expect(part("1.3", mail, "doel").quote).toBe("Vraag ze om voor maandag te laten weten of ze kunnen");
  });

  it("does not take “omdat” as a goal", () => {
    expect(part("1.3", "Schrijf een mail dat het overleg verplaatst is omdat de zaal bezet is.", "doel").found).toBe(false);
  });

  it("keeps “mijn collega’s” whole", () => {
    expect(part("1.3", "Mail mijn collega's over de planning.", "context").quote).toBe("mijn collega's");
    expect(part("1.3", "Mail mijn collega’s over de planning.", "context").quote).toBe("mijn collega’s");
  });
});

describe("34. a word inside an unfilled blank is no part", () => {
  it("1.3: the words in [situatie] and [doel] are not context and goal", () => {
    const prompt = "Schrijf een mail aan [klant]. [situatie]. [doel].";
    const feedback = local("1.3", prompt);
    expect(feedback.parts.find((p) => p.id === "context")).toEqual({
      id: "context",
      label: "Context",
      found: false,
      tip: "Vul [situatie] nog in.",
    });
    expect(feedback.parts.find((p) => p.id === "doel")).toEqual({
      id: "doel",
      label: "Doel",
      found: false,
      tip: "Vul [doel] nog in.",
    });
    expect(feedback.summary).toBe("Dit mist nog: je context en wat de lezer moet doen of weten.");
  });

  it("0.1: the word in [lezer] is no reader", () => {
    const prompt = "Leg in 3 zinnen uit wat je bent aan [lezer].";
    expect(part("0.1", prompt, "lezer")).toEqual({ id: "lezer", label: "Lezer", found: false, tip: "Vul [lezer] nog in." });
    expect(local("0.1", prompt).summary).toBe("Dit mist nog: je lezer.");
  });
});

describe("35. a whole sentence needs a small connecting word", () => {
  const zin = (prompt: string) =>
    judged("0.1", prompt, "Goed.", [no("zin", "Schrijf in hele zinnen."), no("taak"), no("lezer")]).parts[0];

  it.each(["leg uit wat jij bent", "Kun je uitleggen wat AI is"])("%s is a whole sentence", (prompt) => {
    expect(zin(prompt)).toEqual({ id: "zin", label: "Hele zinnen", found: true });
  });

  it.each([
    "schrijf mail klant vertraging",
    "maak uitnodiging borrel vrijdag",
    "checklist ai voor werk",
    "uitleg AI collega, help me",
  ])("%s is telegram style and follows the model", (prompt) => {
    expect(zin(prompt).found).toBe(false);
  });
});

describe("36. the AI path asks for the number when no part carries it", () => {
  const about = "Kun je uitleggen wat je bent voor iemand op kantoor die nog nooit AI heeft gebruikt";
  const all = [yes("zin"), yes("taak"), yes("lezer")];
  const nearly = "Bijna! Vraag ook nog om 3 zinnen.";
  const heading = (prompt: string, parts: Answer[] = all, summary = "Sterke prompt!") =>
    judged("0.1", prompt, summary, parts).summary;

  it("when all parts are there", () => {
    expect(heading(`${about}?`)).toBe(nearly);
  });

  it("as the last item when parts are missing, as in the simple check", () => {
    expect(heading("Kun je uitleggen wat je bent?", [yes("zin"), yes("taak"), no("lezer")])).toBe(
      "Goed begin. Dit mist nog: je lezer en 3 zinnen.",
    );
    expect(heading("uitleg", [no("zin"), no("taak"), no("lezer")])).toBe(
      "Dit mist nog: hele zinnen, wat de assistent moet doen, je lezer en 3 zinnen.",
    );
  });

  it.each(["in één zin", "kort", "in een paar zinnen"])("still asks for 3 sentences with “%s”", (length) => {
    expect(heading(`${about}, ${length}?`)).toBe(nearly);
  });

  it.each([
    "in 3 zinnen",
    "in drie zinnen",
    "in drie korte zinnen",
    "kort: drie zinnen",
    "three sentences",
    "3 sentences",
    "in Three short sentences",
    "a three-sentence answer",
    "ten sentences",
    "in 3 punten",
  ])("says nothing about the number with “%s”", (length) => {
    expect(heading(`${about}, ${length}?`)).toBe(strong);
  });

  it.each(["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"])(
    "cannot tell what “%s sentences” asks, so claims nothing",
    (number) => {
      expect(askedCount(TASKS["0.1"].kantoor, `Explain it in ${number} sentences`)?.asked).not.toBe("no");
    },
  );

  it.each(["ten behoeve van een nieuwe collega", "ten minste voor een nieuwe collega", "ten eerste is dat handig"])(
    "does not read the Dutch “%s” as a number",
    (words) => {
      expect(heading(`${about}, ${words}?`)).toBe(nearly);
    },
  );

  it("keeps the heading with blanks open", () => {
    const prompt = `${about}, zoals bij [onderwerp]?`;
    expect(heading(prompt)).toBe(BLANKS_LEFT);
    expect(heading(prompt, [yes("zin"), yes("taak"), no("lezer")])).toBe("Goed begin. Dit mist nog: je lezer.");
  });

  it("keeps the heading for another task", () => {
    const off = "Dit past nog niet bij de opdracht: vraag om uitleg.";
    expect(heading("Geef me een recept voor lasagne voor mijn team.", all, off)).toBe(otherTask);
  });

  it("leaves the number to the model when the level has “vorm”", () => {
    const prompt = "Ik werk op kantoor. Waarmee kun je mij deze week helpen?";
    expect(judged("0.2", prompt, "Sterke prompt!", [yes("taak"), yes("context"), yes("vorm")]).summary).toBe(strong);
  });

  /** Every level and persona where only the heading can ask for the number. */
  const unsaid = levels.flatMap((level) =>
    PERSONAS.filter((persona) => !RUBRICS[level.id].includes("vorm") && askedCount(TASKS[level.id][persona], "")).map(
      (persona) => ({ level, persona, name: `${level.id} ${persona}` }),
    ),
  );

  it("touches these levels", () => {
    expect(unsaid.map((u) => u.name)).toEqual([
      "0.1 kantoor",
      "0.1 student",
      "1.1 kantoor",
      "1.1 student",
      "1.2 kantoor",
      "1.2 student",
      "1.5 student",
    ]);
  });

  it.each(unsaid)("the example of $name asks for the number", ({ level, persona }) => {
    const example = EXAMPLES[level.id] ?? level.yourTurn[persona].prompt;
    expect(askedCount(TASKS[level.id][persona], example)?.asked).toBe("yes");
  });
});

describe("37. only a heading that says all is there makes the robot proud", () => {
  const about = "Kun je uitleggen wat je bent voor iemand op kantoor die nog nooit AI heeft gebruikt";

  it("says so in both coaches when nothing is left", () => {
    const parts = [yes("zin"), yes("taak"), yes("lezer")];
    expect(judged("0.1", `${about}, in 3 zinnen?`, "Sterke prompt!", parts).summary).toContain(ALL_THERE);
    expect(judged("0.1", `${about}, in 3 zinnen?`, "Goed, maar nog niet.", parts).summary).toContain(ALL_THERE);
    expect(local("0.1", `${about}, in 3 zinnen?`).summary).toContain(ALL_THERE);
  });

  it("does not say so while the number is not asked", () => {
    const parts = [yes("zin"), yes("taak"), yes("lezer")];
    expect(judged("0.1", `${about}?`, "Sterke prompt!", parts).summary).not.toContain(ALL_THERE);
    expect(local("0.1", `${about}?`).parts.every((p) => p.found)).toBe(true);
    expect(local("0.1", `${about}?`).summary).toBe("Vraag ook nog om 3 zinnen. Kijk zelf of het bij de opdracht past.");
    expect(local("0.1", `${about}?`).summary).not.toContain(ALL_THERE);
  });
});
