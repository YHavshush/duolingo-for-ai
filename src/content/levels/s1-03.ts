import { beter, card, checkEerst, jouwBeurt, level, per, waarNietWaar, watIsDitStuk, watMist, withTip } from "../builders";
import type { Example } from "../types";

const moetenWeten = (prompt: string) =>
  watMist({
    question: "De lezers moeten daarna iets doen. Tik alles aan wat de assistent nog moet weten.",
    prompt,
    options: [
      "Aan wie het is",
      "Wat de nieuwe datum of tijd is",
      "Wat de lezer moet doen",
      "Hoe de oude planning is gemaakt",
      "Wat ik verder die week doe",
    ],
    correct: ["Aan wie het is", "Wat de nieuwe datum of tijd is", "Wat de lezer moet doen"],
    multiple: true,
    why: "zonder deze drie dingen moet de assistent gaan verzinnen of lege plekken laten. De andere twee helpen de lezer niet.",
  });

const stukken = (a: string, b: string, c: string) =>
  watIsDitStuk({
    question: "Wat is dit stuk?",
    targets: ["Taak", "Context"],
    items: [
      [a, "Taak"],
      [b, "Context"],
      [c, "Context"],
    ],
    why: "de taak zegt wat de assistent doet, de context zegt in welke situatie.",
  });

const nietNodig = (vervanging: string) => `wat mag, weet je hier al. Haal weg wat niet nodig is, bijvoorbeeld "${vervanging}" in plaats van de naam.`;

const cadeautip = (added: string, answer: string): Example => ({
  part: "context",
  question: "Geef me een cadeautip",
  without: { label: "Zonder context", answer: "Een boek, een plant of een cadeaubon." },
  with: { label: "Met context", added, answer },
});

export default level({
  id: "1.3",
  title: "Geef context",
  learn: "de achtergrond te geven die de assistent nodig heeft: voor wie, waarom, en wat er al speelt.",
  cards: [
    card(0, "**Context** is wat de assistent moet weten over jouw situatie. Zonder context krijg je een tip die bij iedereen past, en daarom bij niemand.", {
      example: per(
        cadeautip("voor een collega die met pensioen gaat en graag wandelt. Maximaal € 25.", "Een wandelgids, met voorin een wens van het hele team."),
        cadeautip("voor een vriendin die op kamers gaat en graag kookt. Maximaal € 25.", "Een kookboek voor één pan, met jouw lievelingsrecept voorin."),
      ),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Welke is beter?",
        context: "Project Noord is af. Vrijdag om 16:00 is er daarom een borrel in de kantine.",
        options: [
          "Schrijf een uitnodiging voor de borrel: vrijdag 16:00, kantine, Noord is af.",
          "Schrijf een uitnodiging voor de teamborrel van vrijdag, met een pakkende kop.",
        ],
        correct: "a",
        outputs: [
          '"Project Noord is af! Dat vieren we vrijdag om 16:00 in de kantine. Kom je ook proosten?"',
          '"**Proost!** Vrijdag is de teamborrel, om [tijd] in [plek]. Kom je ook?"',
        ],
        why: "een kop zegt niets over jouw situatie. Noem tijd, plek en reden, anders blijven die open.",
      }),
      beter({
        question: "Welke is beter?",
        context: "Voor het vak Marketing zoek je studenten die eten laten bezorgen. Je enquête duurt 3 minuten.",
        options: [
          "Kun je een oproep schrijven voor onze enquête, met een pakkende kop erboven?",
          "Schrijf een oproep voor onze enquête Marketing: wie laat eten bezorgen? 3 min.",
        ],
        correct: "b",
        outputs: [
          '"**Jouw mening telt!** Doe mee aan onze enquête over [onderwerp]."',
          '"Laat jij wel eens eten bezorgen? Help ons met ons project voor Marketing. Invullen kost maar 3 minuten."',
        ],
        why: "een kop zegt niets over jouw situatie. Wie je zoekt en hoe lang het duurt wel.",
      }),
    ),
    per(
      moetenWeten("Schrijf een mail waarin staat dat de deadline verschuift."),
      moetenWeten("Schrijf een appje dat we later gaan beginnen."),
    ),
    withTip(
      "De **taak** is wat de assistent moet doen. De **context** is wat hij moet weten over jouw situatie.",
      per(
        stukken("Maak een agenda voor het overleg van maandag.", "We lopen bij project Zuid een week achter.", "Mark en Fatima zijn er voor het eerst bij."),
        stukken("Maak een taakverdeling voor ons project.", "We zijn met drie: Daan, Noor en ik.", "Het verslag moet over twee weken af zijn."),
      ),
    ),
    per(
      checkEerst({
        question: "Welke vraag stel je eerst?",
        context: "Je zit in je werkaccount en van je werk mag je daarin klantmails gebruiken. Je wilt een antwoord op een vraag over de levertijd. In de mail staan een naam en telefoonnummer.",
        options: [
          "Is dit echt mijn werkaccount?",
          "Heeft de assistent die naam en dat nummer nodig?",
          "Is de mail niet te lang om te plakken?",
        ],
        correct: "b",
        why: nietNodig("de klant"),
      }),
      checkEerst({
        question: "Welke vraag stel je eerst?",
        context: "Je zit in je eigen account en van je opleiding mag je onderzoeksantwoorden met Gemini verwerken. Je wilt de hoofdpunten uit je enquête. In de lijst staan namen en e-mailadressen.",
        options: [
          "Mag ik Gemini voor mijn onderzoek gebruiken?",
          "Heeft Gemini die namen en adressen nodig?",
          "Is de lijst niet te lang om te plakken?",
        ],
        correct: "b",
        why: nietNodig("deelnemer 1"),
      }),
    ),
    waarNietWaar([
      ["Hoe meer oude mails of appjes je erbij plakt, hoe beter het antwoord.", false, "Geef wat helpt. De rest leidt af en bevat vaak gegevens van anderen."],
      ["Zeggen waaróm je iets vraagt, helpt de assistent.", true, "Dan kan de assistent beter kiezen wat belangrijk is."],
    ]),
  ],
  remember: [
    "**Context** is wat de assistent moet weten: voor wie het is, wat je doel is en wat er al is gebeurd.",
    "Twijfel je? Vraag jezelf wat een nieuwe collega nog niet zou weten.",
    "Laat weg wat de assistent niet nodig heeft, zoals een telefoonnummer of de achternaam van iemand anders.",
  ],
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Schrijf een korte mail aan [wie, zonder achternaam].\nSituatie: [wat er speelt].\nDoel: ik wil dat de lezer [wat de lezer moet doen].",
    "Schrijf een kort bericht aan [wie].\nSituatie: [wat er speelt].\nDoel: ik wil dat de lezer [wat de lezer moet doen].",
  ),
});
