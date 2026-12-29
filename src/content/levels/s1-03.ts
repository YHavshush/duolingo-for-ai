import { beter, card, jouwBeurt, level, per, stuurBij, waarNietWaar, watIsDitStuk, watMist, withTip } from "../builders";
import type { Example } from "../types";

const moetenWeten = (prompt: string) =>
  watMist({
    question: "De lezers moeten daarna iets doen. Wat moet de assistent nog weten?",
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

const echteContext = (weetHijAl: string) => `met de juiste dagen erbij kan de assistent wel iets maken. Alleen langer of netter maakt het antwoord niet beter, en ${weetHijAl}, wist hij al.`;

const cadeautip = (added: string, answer: string): Example => ({
  part: "context",
  talk: [
    { label: "Zonder context", ask: "Geef me een cadeautip.", answer: "Een boek, een plant of een cadeaubon." },
    { label: "Met context", ask: `Geef me een cadeautip **${added}**`, answer, good: true },
  ],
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
        question: "Welke prompt geeft een uitnodiging die je zo kunt sturen?",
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
        question: "Welke prompt geeft een oproep die je zo kunt delen?",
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
      stuurBij({
        question: "Je hebt niets aan dit antwoord. Wat stuur je?",
        context: 'Je vroeg: "Schrijf een antwoord aan een klant die vraagt waar de bestelling blijft." De assistent schreef: "Je bestelling komt zo snel mogelijk."',
        options: [
          "Kun je het antwoord wat langer en vriendelijker maken voor deze klant?",
          "De bestelling is maandag verstuurd en komt donderdag aan. Verwerk dat.",
          "De klant wacht op een bestelling en wil graag weten waar die blijft.",
        ],
        correct: "b",
        results: [
          '"Wat fijn dat je bij ons hebt besteld! Je bestelling komt echt zo snel mogelijk naar je toe."',
          '"Goed nieuws: je bestelling is maandag verstuurd en komt donderdag bij je aan."',
          '"We snappen dat je wilt weten waar je bestelling blijft. Die komt zo snel mogelijk."',
        ],
        why: echteContext("dat de klant wacht"),
      }),
      stuurBij({
        question: "Je hebt niets aan dit antwoord. Wat stuur je?",
        context: 'Je vroeg: "Maak een planning voor mijn tentamens." De assistent schreef: "Begin op tijd en verdeel de stof over de weken."',
        options: [
          "Kun je de planning wat langer en overzichtelijker voor me maken?",
          "Ik heb binnenkort tentamens en wil graag weten wanneer ik moet leren.",
          "Statistiek is op 12 januari, Marketing op 15 januari. Ik leer alleen 's avonds.",
        ],
        correct: "c",
        results: [
          '"**Planning.** Week 1: begin op tijd. Week 2: verdeel de stof. Week 3: herhaal alles."',
          '"Goed dat je wilt plannen! Begin op tijd en leer elke dag een stukje."',
          '"T/m 11 januari: elke avond Statistiek. 13 en 14 januari: \'s avonds Marketing."',
        ],
        why: echteContext("dat je tentamens hebt"),
      }),
    ),
    waarNietWaar([
      ["In een gewone chat ziet de assistent vanzelf wat er vandaag bij jou is gebeurd.", false, "Dat weet hij pas als jij het vertelt."],
      ["Zeggen waaróm je iets vraagt, helpt de assistent.", true, "Dan kan de assistent beter kiezen wat belangrijk is."],
    ]),
  ],
  remember: {
    title: "Context",
    part: "context",
    points: [
      { icon: "person", text: "**Context** is wat de assistent moet weten: voor wie het is, wat je doel is en wat er al is gebeurd." },
      { icon: "question", text: "Twijfel je? Vraag jezelf wat een **nieuwe collega** nog niet zou weten." },
      { icon: "plus", text: "Geef **alles wat helpt** bij deze vraag. Wat over iets anders gaat, hoeft er niet bij." },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Schrijf een korte mail aan [wie].\nSituatie: [wat er speelt].\nDoel: ik wil dat de lezer [wat de lezer moet doen].",
    "Schrijf een kort bericht aan [wie].\nSituatie: [wat er speelt].\nDoel: ik wil dat de lezer [wat de lezer moet doen].",
  ),
});
