import { beter, card, jouwBeurt, level, per, sorteer, stuurBij, vulAan, waarNietWaar, withTip } from "../builders";
import { familyOf, isFast, models } from "../models";

const [snel, nadenken] = ["Snelle stand is genoeg", "Laat nadenken"];

const stand = (items: [string, string][]) =>
  sorteer({
    question: "Welke stand past bij deze taak?",
    targets: [snel, nadenken],
    items,
    why: "begin snel en laat nadenken als de taak meer stappen heeft.",
  });

const [klein, groot] = ["Klein en snel", "Groot en krachtig"];

const familieKaart = [
  "**Elke maker heeft een familie.** Klein is snel, groot denkt dieper.",
  "| | Snel | Midden | Krachtig |",
  "|---|---|---|---|",
  ...models.families.filter((f) => f.row).map((f) => `| ${f.assistant} | ${f.row!.join(" | ")} |`),
  `Copilot gebruikt modellen van onder andere OpenAI en Anthropic. De namen veranderen vaak (dit was ${models.asOf}).`,
].join("\n");

export default level({
  id: "0.7",
  title: "Modellen: snel of nadenken",
  learn: "wanneer een snelle stand genoeg is en wanneer je de assistent laat nadenken.",
  cards: [
    card(0, "**Snel of nadenken.** Een **model** is de motor van de assistent. Vaak kun je kiezen hoe hij werkt.", {
      tiles: [
        { icon: "bolt", title: "Snelle stand", text: "Voor gewone en kleine klussen." },
        { icon: "clock", title: "Nadenkstand", text: "Neemt meer tijd, beter bij lastige vragen." },
      ],
      foot: "Nadenken is een instelling, geen aparte assistent.",
    }),
    card(2, familieKaart),
  ],
  puzzles: [
    per(
      beter({
        question: "Welke stand past beter bij deze klus?",
        context: 'Je wilt "bedankt, tot dinsdag" netjes opschrijven voor een klant.',
        options: ["De nadenkstand, omdat de toon naar een klant ertoe doet.", "De snelle stand, omdat het om één kort, gewoon zinnetje gaat."],
        correct: "b",
        why: "belangrijk is niet hetzelfde als lastig. Eén zinnetje vraagt geen extra denktijd. De toon lees je zelf na.",
      }),
      beter({
        question: "Welke stand past beter bij deze klus?",
        context: "Je zoekt een spelfout in één zin van je verslag.",
        options: ["De snelle stand, omdat het om één korte, gewone zin gaat.", "De nadenkstand, omdat een spelfout in je verslag ertoe doet."],
        correct: "a",
        why: "belangrijk is niet hetzelfde als lastig. Eén korte zin vraagt geen extra denktijd.",
      }),
    ),
    withTip(
      "De **stand** kies je soms zelf, soms kiest de app. Zoek in je app naar een knop met snel, denken of auto.",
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
    ),
    sorteer({
      question: "Wat voor model is dit?",
      targets: [klein, groot],
      items: models.matchPuzzle.map((name): [string, string] => [`${familyOf(name).assistant} ${name}`, isFast(name) ? klein : groot]),
      why: "bijna elke maker heeft kleine, snelle en grote, krachtige modellen. De namen veranderen, dit idee blijft. Je hoeft ze niet te onthouden.",
    }),
    vulAan({
      question: "Vul aan",
      template: "In de nadenk-stand is de assistent meestal ___, maar beter bij ___ vragen.",
      chips: ["trager", "lastige", "sneller", "korte"],
      answers: ["trager", "lastige"],
      why: "nadenken kost tijd, dus hij is trager. Die tijd loont bij lastige vragen, niet bij korte.",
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
      why: "nog eens of langer maakt het niet beter. Zeg wat je mist en zet de nadenk-stand aan, als die er is.",
    }),
    waarNietWaar([
      ["Voor een kort mailtje is het zwaarste model de beste keuze.", false, "het is vaak trager en kan meer van je limiet kosten."],
      ["In de nadenk-stand kan de assistent nog steeds fouten maken.", true, "langer nadenken haalt niet alle fouten eruit. Blijf controleren."],
      ["Gebruikt iemand anders dezelfde app, dan zien jullie dezelfde keuzes.", false, "dat hangt ook af van abonnement en beheerder."],
    ]),
  ],
  remember: {
    title: "Snel of nadenken",
    points: [
      { icon: "bolt", text: "De **snelle stand** is voor gewone klussen, de **nadenk-stand** voor lastige vragen. Nadenken is een instelling, geen aparte assistent." },
      { icon: "motor", text: "Soms kies je ook een **model**: klein is snel, groot denkt dieper. De namen veranderen vaak." },
      { icon: "person", text: "Wat jij ziet, hangt af van je **account**. Soms kiest de app zelf." },
    ],
  },
  yourTurn: jouwBeurt(
    "Kijk in ChatGPT, Gemini, Copilot of Claude wat je kunt kiezen. Stel de vraag eerst snel. Zet daarna de nadenk-stand aan, als die er is, en stel hem opnieuw:",
    "Ik wil een teamdag voor 8 collega's plannen. Welke dingen vergeet men vaak?",
    "Ik begin over 4 weken aan een groepsproject met 3 mensen. Welke dingen vergeet men vaak?",
  ),
  verify: [
    "Checked 23-12-2026, sources in docs/fact-check.md: model families per maker (models.json), and which plans let you choose. Names change often: check models.json again before release.",
    "Onthouden: still to verify per tool and plan: the exact names of modes in the Dutch interface.",
    "Thinking or heavier models use more of the limit: checked for ChatGPT and Gemini, still to verify for Claude and Copilot.",
  ],
});
