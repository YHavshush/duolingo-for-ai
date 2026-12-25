import { beter, card, checkEerst, jouwBeurt, kloptDit, level, per, sorteer, waarNietWaar, withTip } from "../builders";

const account = (werk: string) =>
  sorteer({
    question: "Welk account past hierbij?",
    targets: ["Gratis", "Betaald", "Werkaccount"],
    items: [
      ["Ik wil AI eerst eens proberen.", "Gratis"],
      ["Ik gebruik het privé elke dag en loop steeds tegen de limiet aan.", "Betaald"],
      [werk, "Werkaccount"],
    ],
    why: "proberen kan gratis, betaald is voor veel gebruik. Is er al een account geregeld, gebruik dan dat.",
  });

const welkAccount = (situatie: string) =>
  checkEerst({
    question: "Wat check je eerst?",
    context: situatie,
    options: [
      "Hoe lang mag het antwoord worden?",
      "In welk account zit ik nu, en past dat hierbij?",
      "Welke stand geeft hier het beste antwoord?",
    ],
    correct: "b",
    why: "de regels verschillen per account. Hoe lang het antwoord wordt en welke stand je kiest, komt daarna.",
  });

// Names the option it is about: the right one can be out of view.
const minder = (naam: string) =>
  `met '${naam}' krijg je ongeveer dezelfde hulp en deel je minder gegevens. Ook een naam alleen wijst iemand aan. Kijk ook of de tekst zelf iemand herkenbaar maakt.`;

const overAccount = (regels: [string, boolean, string]) =>
  waarNietWaar([
    ["Is je limiet op, dan kun je alleen verder als je betaalt.", false, "vaak kun je ook wachten tot je tegoed weer aanvult. Ook betaalde abonnementen hebben limieten."],
    ["Bij een privé-account kun je in de instellingen vaak zelf kiezen over training.", true, "vaak staat dat bij de privacy-instellingen. Bij werkaccounts staat training meestal standaard uit, zoals bij Microsoft 365 Copilot, ChatGPT Business, Gemini in Workspace en Claude Team."],
    regels,
  ]);

const overGegevens = () =>
  waarNietWaar([
    ["Haal je de namen weg, dan is een tekst anoniem.", false, "een functie of verhaal kan iemand nog verraden."],
    ["Verwijder je een gesprek, dan is het bij de dienst ook meteen weg.", false, "de dienst kan het nog een tijd bewaren."],
    ["Een tijdelijk gesprek komt meestal niet in je lijst met eerdere gesprekken.", true, "daar is het voor bedoeld. De dienst kan het nog wel even bewaren."],
  ]);

export default level({
  id: "0.10",
  title: "Kosten en veiligheid",
  learn: "welk account je hebt, hoe je met je limiet omgaat en wat je vraagt voor je iets deelt.",
  cards: [
    card(0, "**Drie soorten.**", {
      asOf: "23-12-2026",
      tiles: [
        { title: "Gratis", text: "Om te beginnen, met limieten." },
        { title: "Betaald", text: "Vaak zo'n 20 tot 25 euro per maand, soms is er een goedkopere versie." },
        { title: "Werk of school", text: "Geregeld en beheerd door de organisatie." },
      ],
      foot: "Een **limiet** is een tegoed. Is het op, dan wacht je tot het weer aanvult. Zuinig doen? Gebruik de snelle stand. Bij sommige diensten helpt het ook om per onderwerp een nieuw gesprek te beginnen.",
    }),
    card(2, "**Vier vragen vóór je plakt.**", {
      tiles: [
        { icon: "person", title: "Welk account gebruik ik?" },
        { icon: "work", title: "Wat mag daarin van mijn werk of opleiding?" },
        { icon: "shield", title: "Staan er persoonsgegevens in?" },
        { icon: "pencil", title: "Kan ik die weghalen?" },
      ],
    }),
  ],
  puzzles: [
    per(
      account("Bij Bureau Noord krijg ik een account met een beheerder."),
      account("Op mijn bijbaan krijg ik een account met een beheerder."),
    ),
    per(
      beter({
        question: "Welke prompt is de beste?",
        context: "Je wilt een klacht beantwoorden en zo min mogelijk persoonsgegevens delen.",
        options: [
          "Beantwoord de klacht van J. de Wit, Kerkstraat 8, klant 4471, over de late levering.",
          "Beantwoord de klacht van 'klant A' over de late levering van vorige week.",
          "Beantwoord de klacht van J. de Wit over de late levering, zonder adres en klantnummer.",
        ],
        correct: "b",
        why: minder("klant A"),
      }),
      beter({
        question: "Welke prompt is de beste?",
        context: "Je wilt een interview samenvatten en zo min mogelijk persoonsgegevens delen.",
        options: [
          "Vat samen wat 'deelnemer 1' in het interview over bezorgen zei.",
          "Vat samen wat Tim Bos (21, hbo Logistiek) in het interview over bezorgen zei.",
          "Vat samen wat Tim uit jaar 2 van Logistiek in het interview over bezorgen zei.",
        ],
        correct: "a",
        why: minder("deelnemer 1"),
      }),
    ),
    per(
      welkAccount("Je hebt een privé-account en een werkaccount. Je wilt een antwoord op een klantmail laten schrijven."),
      welkAccount("Je hebt een eigen account en een account van je bijbaan. Je wilt hulp met interviews voor je studie."),
    ),
    withTip(
      "**Training** betekent hier: de maker gebruikt gesprekken om de modellen te verbeteren.",
      per(
        overAccount(["Voor bedrijfsinformatie is een AI-assistent niet bedoeld.", false, "dat hangt af van je account en de regels van je werk."]),
        overAccount(["Mag je AI gebruiken voor je studie, dan mag je de tekst ook zo inleveren.", false, "dat verschilt per vak en per opdracht. Vraag het na, en ook of je het gebruik moet melden."]),
      ),
    ),
    { ...overGegevens(), id: "0.10-p6" },
    kloptDit({
      question: "Eén zin staat niet in de bron. Tik die aan.",
      source: "Bij werkaccount X wordt standaard niet op jullie data getraind. Privé kies je zelf.",
      tool: "Copilot",
      sentences: [
        "Bij een werkaccount wordt standaard niet getraind op jullie data.",
        "Je mag er dus een mail met namen in plakken.",
        "Privé maak je zelf de keuze.",
      ],
      correct: 2,
      why: "de andere twee staan in de bron, wat je mag plakken niet. Niet trainen is iets anders dan mogen: dat bepaalt ook je organisatie.",
    }),
  ],
  remember: {
    title: "Veilig delen",
    points: [
      { icon: "question", text: "Vraag vóór je plakt: **welk account** is dit, **wat mag** daarin, staan er **persoonsgegevens** in, en kan ik die weghalen?" },
      { icon: "lock", text: "Bij werkaccounts worden je gesprekken meestal niet voor **training** gebruikt. Privé verschilt het per dienst: kijk bij de privacy-instellingen." },
      { icon: "clock", text: "Je kunt gesprekken vaak **verwijderen**, of soms een **tijdelijk gesprek** voeren. De dienst kan ze toch nog een tijd bewaren." },
    ],
  },
  yourTurn: jouwBeurt(
    "Kijk in ChatGPT, Gemini, Copilot of Claude welk account en abonnement je hebt, en wat bij privacy aan staat. Plak daarna:",
    "Maak een checklist van 4 vragen die ik stel voordat ik werkinformatie met een AI-assistent deel.",
    "Maak een checklist van 4 vragen die ik stel voordat ik studie- of onderzoeksgegevens met een AI-assistent deel.",
  ),
  verify: [
    "Checked 23-12-2026, sources in docs/fact-check.md: training is off by default for the four named work products; deleted and temporary chats can be kept for a while; euro prices come from Dutch comparison sites, not from the makers' own pages.",
    "Still to verify: limits and reset times per tool, and training settings in the new personal Copilot app (Microsoft's pages describe the older app).",
    "Never present any data type as always forbidden; it depends on tool, plan, settings and employer/school.",
  ],
});
