import { beter, card, checkEerst, jouwBeurt, level, per, same, waarNietWaar, watMist, welkeFunctie } from "../builders";

const welkDeel = (bord: string) =>
  watMist({
    question: "Wat mist er?",
    context: `Op ${bord} staan ook aantekeningen van een andere groep. Je voegt een foto van het hele bord toe.`,
    prompt: "Zet onze afspraken van deze foto in een lijst.",
    options: ["De nadenk-stand", "Welk deel van het bord je bedoelt", "Wie de foto heeft gemaakt", "Hoe groot de foto is"],
    correct: ["Welk deel van het bord je bedoelt"],
    why: "de assistent leest het hele bord en weet niet welk deel van jullie is. Zeg het erbij, of snijd de foto bij.",
  });

const functie = (pdf: string) =>
  welkeFunctie({
    question: "Hoe geef je dit het makkelijkst aan de assistent?",
    targets: ["Foto", "Bestand", "Spraak"],
    items: [
      ["Aantekeningen op een whiteboard.", "Foto"],
      [pdf, "Bestand"],
      ["Je loopt buiten en wilt snel een idee vastleggen.", "Spraak"],
    ],
    why: "wat op papier of een bord staat, geef je met een foto. Wat al een bestand is, voeg je zo toe. Ben je onderweg, dan praat je.",
  });

export default level({
  id: "0.9",
  title: "Bestanden, foto's en spraak",
  learn: "foto's, bestanden en spraak gebruiken en kiezen wat je deelt.",
  cards: [
    card(0, "Met **+** of de paperclip voeg je een document of foto toe. In veel apps kun je ook **praten** in plaats van typen, via de microfoon.", {
      example: same({
        talk: [
          { label: "Zonder foto", ask: "Zet de afspraken van het bord in een lijst.", answer: "Ik zie geen bord. Kun je typen wat erop staat?" },
          { label: "Met foto", ask: "Zet de afspraken van het bord in een lijst. **+ foto van het bord**", answer: "1. Zaal boeken. 2. Vrijdag bellen. 3. Taart halen.", good: true },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Wat voeg je toe?",
        context: "Je wilt de actiepunten van gisteren op een rij.",
        options: [
          "De projectmap met de verslagen van de overleggen van dit jaar.",
          "Het verslag van het overleg van gisteren over je project.",
          "De agenda van het overleg van gisteren, met alle onderwerpen.",
        ],
        correct: "b",
        why: "met alleen dat verslag zoekt de assistent niet in de verkeerde tekst en deel je minder. In een agenda staan de actiepunten nog niet.",
      }),
      beter({
        question: "Wat voeg je toe?",
        context: "Je wilt de begrippen van college 3 op een rij.",
        options: ["De slides van college 3, dat over doelgroepen ging.", "De slides van college 1 tot en met 6, van ditzelfde vak.", "De studiehandleiding, met het onderwerp van elk college."],
        correct: "a",
        why: "met alleen die slides zoekt de assistent niet in de verkeerde tekst en deel je minder. In een studiehandleiding staan de begrippen vaak niet.",
      }),
    ),
    per(welkDeel("de flip-over"), welkDeel("het whiteboard")),
    per(functie("Een verslag dat als pdf in je map staat."), functie("Een opdracht die als pdf in je map staat.")),
    checkEerst({
      question: "Je wilt tips voor de opmaak van een lijst. Er staan namen en telefoonnummers in. Wat check je eerst?",
      options: [
        "Staat deze lijst al in een gedeelde map?",
        "Is de lijst niet te lang om in één keer te delen?",
        "Zijn de echte namen en nummers hiervoor wel nodig?",
      ],
      correct: "c",
      why: "voor opmaak is nepinformatie genoeg. Waar de lijst staat of hoe lang hij is, verandert dat niet.",
    }),
    waarNietWaar([
      ["Een assistent kan woorden op een wazige foto verkeerd lezen.", true, "onscherpe letters en cijfers lijken op elkaar, dus kijk het na."],
      ["In een gewone chat ziet de assistent vanzelf de bestanden op mijn computer.", false, "hij ziet wat jij toevoegt of koppelt."],
      ["Ingesproken tekst hoef ik alleen bij lange stukken na te lezen.", false, "ook in één zin kan een naam of cijfer fout zijn."],
      ["Een lang bestand leest de assistent van begin tot eind even goed.", false, "er kan iets wegvallen. Vraag ook naar iets achterin en kijk het na."],
    ]),
  ],
  remember: {
    title: "Laat het zien",
    points: [
      { icon: "plus", text: "Voeg een document of foto toe met **+** of de paperclip. Of praat, via de microfoon." },
      { icon: "doc", text: "**Deel wat nodig is.** Kies het juiste bestand en haal namen of privégegevens weg als dat kan." },
      { icon: "check", text: "**Controleer** wat de assistent heeft gelezen of verstaan." },
    ],
  },
  yourTurn: jouwBeurt(
    "Maak een foto van een zelfbedachte notitie. Voeg die toe in ChatGPT, Gemini, Copilot of Claude en plak:",
    "Typ deze notitie uit en maak er een actielijstje van. Zeg erbij wat je niet goed kon lezen.",
    "Typ deze notitie uit en maak er 3 oefenvragen bij. Zeg erbij wat je niet goed kon lezen.",
  ),
  verify: [
    "Kaart 1: bestanden, foto's en spraakinvoer.",
    "Checked 23-12-2026, sources in docs/fact-check.md: voice input exists in ChatGPT, Claude and Copilot. Still to verify: voice in Gemini, image reading, file types and size limits per plan.",
  ],
});
