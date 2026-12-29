import { beter, card, jouwBeurt, koppel, level, per, waarNietWaar } from "../builders";

const zelfdeBedrijf = (items: [string, string][]) =>
  koppel({
    question: "Welke assistent is van hetzelfde bedrijf als deze programma's?",
    targets: ["Copilot", "Gemini", "ChatGPT", "Claude"],
    items,
    why: "Outlook en Word zijn van Microsoft (Copilot), Google Docs en Gmail van Google (Gemini). Of de assistent aan staat, hangt af van je account.",
  });

export default level({
  id: "0.2",
  title: "De bekende AI-assistenten",
  learn: "welke assistenten er zijn en welke jij kunt gebruiken: van je werk of privé.",
  cards: [
    card(0, "**Bekende namen.**", {
      asOf: "23-12-2026",
      tiles: [
        { title: "ChatGPT", text: "Van OpenAI." },
        { title: "Gemini", text: "Van Google, bij sommige accounts ook in Gmail en Docs." },
        { title: "Copilot", text: "Van Microsoft." },
        { title: "Claude", text: "Van Anthropic." },
      ],
      foot: "Er zijn er meer. De basis werkt overal ongeveer hetzelfde.",
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Je wilt weten welke assistent je voor je werk mag gebruiken. Wat doe je?",
        options: [
          "Bij IT of je leidinggevende vragen welke assistent het bedrijf aanbiedt.",
          "De app downloaden die volgens collega Mark het beste werkt en daar beginnen.",
          "De assistent zelf vragen of je hem op je werk mag gebruiken.",
        ],
        correct: "a",
        why: "misschien is er al een account geregeld, met eigen regels. Wat voor een collega werkt, zegt niet wat jij mag gebruiken. En de assistent kent de regels van je werk niet.",
      }),
      beter({
        question: "Je wilt weten welke assistent je voor je studie mag gebruiken. Wat doe je?",
        options: [
          "De app downloaden die volgens je groepsgenoot Daan het beste werkt en daar beginnen.",
          "Op de site van je opleiding kijken of er een account voor studenten is.",
          "De assistent zelf vragen of je hem voor je opleiding mag gebruiken.",
        ],
        correct: "b",
        why: "misschien is er al een account geregeld, met eigen regels. Wat voor Daan werkt, zegt niet wat jij mag gebruiken. En de assistent kent de regels van je opleiding niet.",
      }),
    ),
    koppel({
      question: "Koppel de naam aan de maker.",
      targets: ["OpenAI", "Google", "Microsoft", "Anthropic"],
      items: [
        ["ChatGPT", "OpenAI"],
        ["Gemini", "Google"],
        ["Copilot", "Microsoft"],
        ["Claude", "Anthropic"],
      ],
      why: "elke assistent heeft zijn eigen maker. Staat er bij een app een andere maker, dan kan het namaak zijn.",
    }),
    per(
      zelfdeBedrijf([
        ["Ons kantoor werkt de hele dag in Outlook, Word en Teams.", "Copilot"],
        ["Onze vereniging doet alles in Gmail en Google Docs.", "Gemini"],
      ]),
      zelfdeBedrijf([
        ["Je schoolmail zit in Outlook en je schrijft in Word.", "Copilot"],
        ["Je groepsproject staat in Google Docs en Google Drive.", "Gemini"],
      ]),
    ),
    waarNietWaar([
      ["Een werkaccount wordt beheerd door je werkgever.", true, "bijvoorbeeld bij Microsoft 365 Copilot. Daarom kunnen de regels anders zijn."],
      ["Je moet betalen voordat je AI kunt proberen.", false, "de bekende assistenten hebben een gratis versie, met limieten."],
      ["Wat je in ChatGPT leert, kun je ook in Gemini gebruiken.", true, "typen, doorvragen en controleren werken overal."],
    ]),
    waarNietWaar([
      ["De minimumleeftijd kan per assistent verschillen.", true, "elke maker stelt zelf een grens. Kijk bij de dienst die jij kiest."],
      ["Staat 'ChatGPT' in de naam van een app, dan is die van OpenAI.", false, "er zijn namaak-apps. Controleer de maker."],
      ["Sommige assistenten kun je op een website gebruiken, zonder app.", true, "kies de website of de app van de maker."],
    ]),
  ],
  appQuestion: {
    question: "Welke assistent ga jij gebruiken?",
    options: ["ChatGPT", "Gemini", "Copilot", "Claude", "Anders", "Weet ik nog niet"],
    followUp: { question: "Via werk/school of privé?", options: ["Werk/school", "Privé"] },
  },
  remember: {
    title: "Jouw assistent kiezen",
    points: [
      { icon: "work", text: "Kijk eerst of je **werk of school** een account regelt. Zo'n account heeft een beheerder en eigen regels. Privé kun je gratis beginnen." },
      { icon: "shield", text: "Open je assistent op de website of in de app van de **maker**. Controleer de naam van de maker, want er zijn namaak-apps." },
      { icon: "person", text: "Voor een account geldt een **minimumleeftijd**. Die verschilt per assistent." },
    ],
  },
  yourTurn: jouwBeurt(
    "Zoek uit welke assistent je hebt. Open ChatGPT, Gemini, Copilot of Claude, kijk met welk e-mailadres je bent ingelogd en plak:",
    "Ik werk op kantoor. Noem 3 dingen waarmee je mij deze week kunt helpen. Kort, in gewone taal.",
    "Ik studeer bedrijfskunde. Noem 3 dingen waarmee je mij deze week kunt helpen. Kort, in gewone taal.",
  ),
  verify: [
    "Checked 23-12-2026, sources in docs/fact-check.md: Gemini in Gmail/Docs depends on account, plan and country; minimum age differs (Claude 18, ChatGPT/Gemini/Copilot from 13).",
    "Still to verify: which school accounts include an assistant; website and sign-up steps per tool.",
  ],
});
