import { describe, expect, it } from "vitest";
import { quoteAround, reviewLocally } from "./local";
import { PARTS } from "./rubric";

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

  it("never quotes a label, a single letter or the same words twice", () => {
    const prompts = [
      "Leg in 3 zinnen uit wat jij bent, voor iemand die op kantoor werkt en AI nog nooit heeft gebruikt.",
      "Doel: uitleg. Schrijf. Mijn team.",
      "Maak een overzicht voor mijn team zodat ze weten wat er speelt.",
    ];
    for (const levelId of ["0.1", "1.3", "1.10"]) {
      for (const prompt of prompts) {
        const quotes = reviewLocally({ levelId, persona: "kantoor", prompt }).parts.flatMap((p) => p.quote ?? []);
        for (const q of quotes) {
          expect(prompt).toContain(q);
          expect(q.length).toBeGreaterThanOrEqual(3);
          expect(Object.values(PARTS).map((p) => p.label.toLowerCase())).not.toContain(q.toLowerCase());
        }
        expect(new Set(quotes).size).toBe(quotes.length);
      }
    }
  });
});

/** What people really typed in the review, and what the app should make of it. */
describe("plain Dutch as people type it", () => {
  const parts = (levelId: string, prompt: string) =>
    Object.fromEntries(
      reviewLocally({ levelId, persona: "kantoor", prompt }).parts.map((p) => [p.id, p.found ? (p.quote ?? true) : false]),
    );

  it("knows a line about yourself is context", () => {
    expect(parts("0.2", "ik doe de administratie bij een bouwbedrijf. noem 3 dingen waarmee je me kunt helpen")).toEqual({
      taak: "noem 3 dingen",
      context: "ik doe de administratie bij een bouwbedrijf",
      vorm: "3 dingen",
    });
    expect(parts("0.5", "ik doe marketing jaar 2, vertel wat je weet over mijn opleiding en zeg eerlijk wat je niet weet")).toEqual({
      taak: "vertel wat je weet over mijn opleiding",
      context: "ik doe marketing jaar 2",
      eerlijk: "zeg eerlijk wat je niet weet",
    });
    expect(parts("0.2", "stel me 5 korte vragen over veilig ai gebruik, een voor een, en wacht op mijn antwoord. ik ben 2e jaars marketing")).toEqual({
      taak: "stel me 5 korte vragen over veilig ai gebruik",
      context: "ik ben 2e jaars marketing",
      vorm: "5 korte vragen",
    });
    expect(parts("0.2", "We zijn een klein team en werken op een school. Geef 3 taken die je kunt overnemen").context).toBe(
      "We zijn een klein team",
    );
  });

  it("does not call other words context or task", () => {
    expect(parts("0.2", "Noem 3 tips en wacht op mijn antwoord").context).toBe(false);
    expect(parts("0.5", "Zeg eerlijk wat je niet weet over ons bedrijf").taak).toBe(false);
    expect(parts("0.4", "Ik moet morgen een toets maken voor mijn opleiding").context).toBe("Ik moet morgen een toets maken voor mijn opleiding");
    expect(parts("0.2", "Geef tips voor 8 collega's over 4 weken").vorm).toBe(false);
  });

  it("does not take a noun or half a sentence for a part", () => {
    for (const line of ["Ik heb morgen toets over biologie", "Ik stuur de hele dag mail en gebruik de AI app", "Ik ben leraar en geef les op een school"]) {
      expect(parts("0.2", line).taak, line).toBe(false);
    }
    expect(parts("0.2", "Hoi, we zijn een klein bureau, wat zou AI voor ons kunnen betekenen?")).toMatchObject({
      taak: "wat zou AI voor ons kunnen betekenen",
      context: "we zijn een klein bureau",
    });
    for (const line of ["Antwoord in mijn taal", "Leg AI uit op mijn niveau", "Wat kan ons helpen?"]) {
      expect(parts("0.2", line).context, line).toBe(false);
    }
    expect(parts("0.1", "Schrijf aan de hand van deze tekst een uitleg").lezer).toBe(false);
    expect(parts("0.5", "Wat is AI? verzin alsjeblieft niks").eerlijk).toBe("verzin alsjeblieft niks");
  });

  it("knows more verbs than the examples", () => {
    expect(parts("0.1", "vertel wie je bent aan een student").taak).toBe("vertel wie je bent");
    expect(parts("0.1", "vertel wie je bent").zin).toBe(true);
    expect(parts("0.check", "test me").taak).toBe("test me");
    expect(parts("0.2", "Geef 3 taken").vorm).toBe("3 taken");
    expect(parts("0.10", "Maak een checklist van 4 vragen die ik stel voordat ik werkinformatie met een AI-assistent deel.").taak).toBe(
      "Maak een checklist van 4 vragen",
    );
  });

  it("sees every way to say that nothing may be made up, and shows a short form too", () => {
    for (const line of ["verzin niks", "Verzin er niets bij", "niks verzinnen", "niet gokken", "verzin geen dingen"]) {
      expect(parts("0.9", `Typ deze notitie uit als lijstje. ${line}`).eerlijk, line).toBe(line);
    }
    expect(parts("0.9", "Typ deze notitie uit, kort graag, verzin niks").vorm).toBe("kort graag");
  });

  it("marks the parts and not the sentence", () => {
    const prompt = "leg in 3 zinnen uit wat ai is voor iemand die er nog nooit gebruik van heeft gemaakt";
    expect(parts("0.1", prompt)).toEqual({
      zin: true,
      taak: "leg in 3 zinnen uit wat ai is",
      lezer: "voor iemand die er nog nooit gebruik van heeft gemaakt",
    });
  });

  it("keeps the reader whole, also in the middle of the task", () => {
    expect(parts("0.1", "Leg aan een eerstejaars student uit wat jij bent").lezer).toBe("aan een eerstejaars student");
    expect(parts("0.1", "Leg uit wat jij bent voor een collega van 55 die nog nooit met AI heeft gewerkt").lezer).toBe(
      "voor een collega van 55 die nog nooit met AI heeft gewerkt",
    );
  });

  it("stops the reader where the task goes on", () => {
    expect(parts("0.1", "Leg mijn collega van 60 die weinig met computers doet uit wat een AI-assistent is").lezer).toBe(
      "mijn collega van 60 die weinig met computers doet",
    );
  });

  it("points at the person only", () => {
    const lezer = (prompt: string) => parts("0.1", prompt).lezer;
    expect(lezer("Ik wil dat je onze nieuwe stagiair op de administratie in max 3 zinnen vertelt wat een AI assistent is")).toBe(
      "onze nieuwe stagiair op de administratie",
    );
    expect(lezer("Kun je voor mijn schoonmoeder, die net een nieuwe laptop heeft, in 3 zinnen beschrijven wat je bent")).toBe("voor mijn schoonmoeder");
    expect(lezer("Schrijf aan Fatima dat het overleg niet doorgaat")).toBe("aan Fatima");
  });

  it("reads a request that comes after an introduction", () => {
    const found = parts("0.1", "Mijn tante werkt al jaren bij de gemeente en heeft nog nooit met AI gewerkt. Kun je haar in drie zinnetjes uitleggen wat voor ding jij bent, zonder moeilijke termen?");
    expect(found.taak).toBe("Kun je haar in drie zinnetjes uitleggen wat voor ding jij bent");
    expect(found.lezer).toBe("Mijn tante");
  });

  it.each([
    ["Ik zit met mijn vader aan tafel. Kun jij hem vertellen wat jij bent?", "mijn vader"],
    ["Mag ik een uitleg van drie zinnen over wat je bent, bedoeld voor de receptie?", "voor de receptie"],
    ["Beschrijf jezelf alsof je tegen een kind van 10 praat", "alsof je tegen een kind van 10 praat"],
    ["Kun je mij uitleggen wat jij bent? Ik heb nog nooit AI gebruikt.", "Ik heb nog nooit AI gebruikt"],
    ["Vertel mijn schoonzus wat AI is. Ze werkt in de zorg.", "mijn schoonzus"],
  ])("knows the reader in: %s", (prompt, lezer) => {
    expect(parts("0.1", prompt).lezer).toBe(lezer);
    expect(parts("0.1", prompt).taak).toBeTruthy();
  });

  it.each([
    "Hoi, ik wil graag weten wat jij nou eigenlijk bent. Hou het op 3 zinnen voor mijn vader.",
    "Ik zou graag een uitleg willen over wat jij bent, voor mijn collega's.",
    "Ik zoek een korte uitleg over AI voor mijn collega's",
    "Ik heb een uitleg nodig over wat jij bent voor mijn collega's",
    "Graag een uitleg van drie zinnen over wat jij bent voor mijn collega's",
    "Ik ben benieuwd wat jij bent. Hou het simpel voor mijn collega's",
    "Ik snap niet wat jij bent. Drie zinnen voor een beginner op kantoor.",
    "Doe eens een uitleg in drie zinnen voor mijn collega's over wat jij bent",
  ])("sees the task in: %s", (prompt) => expect(parts("0.1", prompt).taak).toBeTruthy());

  it.each(["Ik ben moe vandaag en mijn collega is ziek", "Ik zoek mijn sleutels", "AI is handig op kantoor voor mijn collega's"])(
    "sees no task in: %s",
    (prompt) => expect(parts("0.1", prompt).taak).toBeFalsy(),
  );

  it("keeps the task whole around 'aan hem'", () =>
    expect(parts("0.1", "Kan je in 3 korte zinnen aan hem vertellen wat je bent").taak).toBe(
      "Kan je in 3 korte zinnen aan hem vertellen wat je bent",
    ));

  it("splits a long question into the task and the reader", () => {
    const long = parts("0.1", "Kun jij voor een nieuwe collega op kantoor die AI nog nooit gebruikt heeft kort vertellen wat jij precies bent?");
    expect(long.lezer).toBe("voor een nieuwe collega op kantoor die AI nog nooit gebruikt heeft");
    expect(long.taak).toContain("vertellen wat jij precies bent");
    expect(parts("0.1", "Kun je voor iemand die niks weet in 3 korte zinnen uitleggen wat je bent?").lezer).toBe("voor iemand die niks weet");
  });

  it("lets the reader that is named as such win", () => {
    const baas = "Schrijf drie zinnen over wat je voor iemand op kantoor kan doen. De tekst is bedoeld voor mijn baas.";
    expect(parts("0.1", baas).lezer).toBe("voor mijn baas");
    expect(parts("0.1", "Leg aan iemand uit wat AI is. De lezer is een nieuwe collega.").lezer).toBe("een nieuwe collega");
  });

  it("does not take other words for the reader or the context", () => {
    expect(parts("0.1", "Ik heb weinig tijd. Leg uit wat AI is.").lezer).toBeFalsy();
    expect(parts("0.1", "Je bent een docent. Leg uit wat AI is.").lezer).toBeFalsy();
    expect(parts("0.1", "Vat mijn berichten van vandaag die belangrijk zijn samen").lezer).toBeFalsy();
    expect(parts("0.1", "Ik ben zelf moeder van twee. Schrijf een tekst over mijn moeder").lezer).toBeFalsy();
    expect(parts("0.1", "Voor iemand die nog nooit AI heeft gebruikt: leg uit wat jij bent").lezer).toBe(
      "Voor iemand die nog nooit AI heeft gebruikt",
    );
    expect(parts("0.1", "Schrijf een mail aan de financiële afdeling").lezer).toBe("aan de financiële afdeling");
    expect(parts("1.3", "Kunnen we een agenda maken?").context).toBeFalsy();
  });

  it("reads the task in other shapes", () => {
    expect(parts("0.1", "Ik wil dat je in 3 korte zinnen vertelt wat jij bent, voor nieuwe collega's").taak).toBe(
      "Ik wil dat je in 3 korte zinnen vertelt wat jij bent",
    );
    expect(parts("0.1", "Kun je aan mijn moeder uitleggen wat jij bent?").lezer).toBe("aan mijn moeder");
    expect(parts("0.1", "Doe alsof ik je oma ben en leg uit wat AI is").lezer).toBe("alsof ik je oma ben");
    expect(parts("1.3", "Schrijf een mail aan mijn klant. We verhuizen volgende week.").context).toBe("We verhuizen volgende week");
  });

  it("knows a task after a polite word, and someone you know as the reader", () => {
    expect(parts("0.2", "Graag plan mijn week").taak).toBe("plan mijn week");
    expect(parts("0.2", "Alsjeblieft check mijn tekst").taak).toBe("check mijn tekst");
    expect(parts("0.1", "Leg uit wat AI is, mijn oma die niks weet moet het snappen").lezer).toContain("mijn oma die niks weet");
    expect(parts("0.1", "Schrijf een uitleg aan de hand van de tekst die ik stuur").lezer).toBe(false);
  });

  it("says that it may have missed something", () => {
    expect(reviewLocally({ levelId: "0.1", persona: "kantoor", prompt: "Leg uit wat jij bent" }).simple).toBe(true);
  });
});
