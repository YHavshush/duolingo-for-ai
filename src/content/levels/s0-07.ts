import { beter, card, jouwBeurt, koppel, level, per, sorteer, stuurBij, vulAan, waarNietWaar } from "../builders";
import { familyOf, matchMakers, models } from "../models";

const [snel, nadenken] = ["Snelle stand is genoeg", "Laat nadenken"];

const stand = (items: [string, string][]) =>
  sorteer({
    question: '"Snelle stand is genoeg" of "Laat nadenken".',
    targets: [snel, nadenken],
    items,
    why: "begin snel en laat nadenken als de taak meer stappen heeft.",
  });

const familieKaart = [
  `**Elke maker heeft een familie.** Bijna elke maker heeft een klein, snel model en een groot, krachtig model, met soms iets ertussen. Voorbeelden, stand ${models.asOf}:`,
  ...models.families.map((f) => `- ${f.line}`),
  "Namen en nummers veranderen een paar keer per jaar. Het idee blijft: klein is snel, groot denkt dieper.",
].join("\n");

export default level({
  id: "0.7",
  title: "Modellen: snel of nadenken",
  learn: "wanneer een snelle stand genoeg is en wanneer je de assistent laat nadenken.",
  cards: [
    card(0, "Een **model** is de motor van de assistent. Vaak kun je kiezen hoe hij werkt:\n- **Snelle stand:** voor gewone en kleine klussen.\n- **Nadenk-stand:** neemt meer tijd, beter bij lastige vragen.\n\nNadenken is een instelling, geen aparte assistent."),
    card(1, "**Twee keuzes.** Soms kies je een lichter of zwaarder **model**. Soms zet je **nadenken** aan of uit. Namen veranderen vaak: zoek woorden als snel, denken of auto. Soms kiest de app zelf. Wat jij ziet, hangt af van je account."),
    card(2, familieKaart),
  ],
  puzzles: [
    per(
      beter({
        question: "Welke is beter?",
        context: '"bedankt, tot dinsdag" netjes maken',
        options: ["De nadenk-stand, omdat de toon naar een klant ertoe doet.", "De snelle stand, omdat het om één kort, gewoon zinnetje gaat."],
        correct: "b",
        why: "een klein klusje heeft geen extra denktijd nodig.",
      }),
      beter({
        question: "Welke is beter?",
        context: "een spelfout zoeken in één zin",
        options: ["De snelle stand, omdat het om één korte, gewone zin gaat.", "De nadenk-stand, omdat een spelfout in je verslag ertoe doet."],
        correct: "a",
        why: "een klein klusje heeft geen extra denktijd nodig.",
      }),
    ),
    per(
      stand([
        ["Een korte uitnodiging voor de teamlunch.", snel],
        ["Een ander woord voor 'overleg'.", snel],
        ["Twee planningen vergelijken die elkaar op punten tegenspreken.", nadenken],
        ["Een rooster voor een teamdag met veel eisen die botsen.", nadenken],
      ]),
      stand([
        ["Een ander woord voor 'belangrijk'.", snel],
        ["Een korte vraag aan Noor netjes maken.", snel],
        ["Een statistiekopgave met meerdere stappen.", nadenken],
        ["Je onderzoeksopzet nakijken op denkfouten.", nadenken],
      ]),
    ),
    koppel({
      question: "Welke modelnaam hoort bij welke maker?",
      targets: matchMakers,
      items: models.matchPuzzle.map((name): [string, string] => [name, familyOf(name).maker]),
      why: "je hoeft de namen niet uit je hoofd te kennen; als je een modelkeuze ziet, weet je zo bij welke maker hij hoort en of hij snel of zwaar is.",
    }),
    vulAan({
      question: "Vul aan",
      template: "In de nadenk-stand is de assistent meestal ___, maar beter bij ___ vragen.",
      chips: ["trager", "lastige", "sneller", "korte"],
      answers: ["trager", "lastige"],
      why: "je ruilt snelheid voor meer zorg.",
    }),
    stuurBij({
      question: "In de snelle stand is het antwoord op een lastige vraag te oppervlakkig. Wat doe je?",
      options: [
        "Dezelfde vraag nog een keer stellen, in dezelfde snelle stand.",
        "Nadenken aanzetten, als dat kan, en zeggen welk punt je mist.",
        "Om hetzelfde antwoord vragen, maar dan twee keer zo lang.",
      ],
      correct: "b",
      results: ["ongeveer hetzelfde antwoord.", "meer kans op een grondig antwoord.", "meer tekst, niet grondiger."],
      why: "zeg wat je mist en zet de nadenk-stand aan als die er is.",
    }),
    waarNietWaar([
      ["Voor een kort mailtje is het zwaarste model de beste keuze.", false, "het is vaak trager en kan meer van je limiet kosten."],
      ["In de nadenk-stand kan de assistent nog steeds fouten maken.", true, "blijf controleren."],
      ["Gebruikt je collega dezelfde app, dan zien jullie dezelfde keuzes.", false, "dat hangt ook af van abonnement en beheerder."],
    ]),
  ],
  yourTurn: jouwBeurt(
    "Kijk in ChatGPT, Gemini, Copilot of Claude wat je kunt kiezen. Stel de vraag eerst snel. Zet daarna de nadenk-stand aan, als die er is, en stel hem opnieuw:",
    "Ik wil een teamdag voor 8 collega's plannen. Welke dingen vergeet men vaak?",
    "Ik begin over 4 weken aan een groepsproject met 3 mensen. Welke dingen vergeet men vaak?",
  ),
  verify: [
    "Checked 23-12-2026, sources in docs/fact-check.md: model families per maker (models.json), and which plans let you choose. Names change often: check models.json again before release.",
    "Kaart 2: still to verify per tool and plan: the exact names of modes in the Dutch interface.",
    "Thinking or heavier models use more of the limit: checked for ChatGPT and Gemini, still to verify for Claude and Copilot.",
  ],
});
