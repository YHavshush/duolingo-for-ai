import { beter, bouw, card, jouwBeurt, level, per, same, stuurBij, vulAan, waarNietWaar, watMist, withTip } from "../builders";

const doeWoord = "een duidelijk doe-woord dat bij je doel past levert meteen iets bruikbaars op. Een samenvatting is ook duidelijk, maar daarmee test je jezelf niet.";

const vul = (template: string) =>
  vulAan({
    question: "Kies het beste doe-woord.",
    template,
    chips: ["Noem", "Vergelijk", "Controleer", "Herschrijf", "Bedenk"],
    answers: ["Noem", "Vergelijk", "Controleer"],
    why: '"Noem" haalt eruit wat er staat, "Bedenk" maakt iets nieuws. "Herschrijf" verandert je tekst, "Controleer" kijkt hem alleen na.',
  });

const geenTaak = (prompt: string) =>
  watMist({
    question: "Wat mist er vooral?",
    prompt,
    options: ["Wat de assistent moet doen", "Een vriendelijke begroeting", "Hoeveel woorden", "Een voorbeeld"],
    correct: ["Wat de assistent moet doen"],
    why: "er staat veel informatie, maar geen taak. Een groet, lengte of voorbeeld helpt daar niet bij.",
  });

const tips = "Je vroeg om hulp en ChatGPT gaf algemene tips over mails schrijven. Wat stuur je nu?";
const cWint = "C zegt wat de assistent moet maken, met de juiste informatie. A blijft bij tips, B geeft iets anders door dan je wilt.";

export default level({
  id: "1.2",
  title: "Zeg wat je wilt",
  learn: "je taak duidelijk te zeggen: wat moet de assistent precies maken of doen?",
  cards: [
    card(0, "Dit is de **taak**: wat moet de assistent doen? Tussen [haakjes] staat in deze cursus wat je zelf invult of plakt.", {
      example: same({
        part: "taak",
        talk: [
          { label: "Zonder taak", ask: "Iets met deze recepten. [recepten]", answer: "Lekkere recepten! Wil je een weekmenu, een samenvatting of iets anders?" },
          { label: "Met taak", ask: "**Maak** van deze recepten **één boodschappenlijst**. [recepten]", answer: "Pasta, tomaten, uien, kaas en twee citroenen.", good: true },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Je wilt zien wie wat moet doen. Welke prompt is de beste?",
        context: "Je hebt notulen van het overleg over project Zuid.",
        source: "Mark belt de leverancier. Pieter past de planning aan. Fatima informeert de klant.",
        options: [
          "Zet uit deze notulen op een rij wie wat moet doen. [notulen]",
          "Vat deze notulen van project Zuid in één zin samen. [notulen]",
          "Maak een net verslag van deze notulen, met een inleiding. [notulen]",
        ],
        correct: "a",
        outputs: [
          '"• Mark: leverancier bellen. • Pieter: planning aanpassen. • Fatima: klant informeren."',
          '"Het overleg ging over de leverancier, de planning en de klant."',
          '"Verslag project Zuid. In dit overleg kwamen de leverancier, de planning en de klant aan bod. …"',
        ],
        why: "samenvatten of een verslag maken is ook een duidelijke taak, maar niet wat je zoekt. Je wilde zien wie wat moet doen: vraag precies dat.",
      }),
      beter({
        question: "Je wilt jezelf testen. Welke prompt is de beste?",
        context: "Je hebt aantekeningen van het college Marketing.",
        source: "De 4 P's: product, prijs, plaats, promotie. Doelgroep: wie je wilt bereiken.",
        options: [
          "Maak van deze aantekeningen 3 oefenvragen. [aantekeningen]",
          "Lees deze aantekeningen en doe er iets mee voor mijn toets. [aantekeningen]",
          "Vat deze aantekeningen samen in een paar zinnen. [aantekeningen]",
        ],
        correct: "a",
        outputs: [
          "\"1. Wat zijn de 4 P's? 2. Wat is een doelgroep? 3. Geef een voorbeeld van 'plaats'.\"",
          "\"Je aantekeningen gaan over de 4 P's en de doelgroep. Zal ik ze samenvatten of uitleggen?\"",
          '"Marketing werkt met de 4 P\'s: product, prijs, plaats en promotie. De doelgroep is wie je wilt bereiken."',
        ],
        why: doeWoord,
      }),
    ),
    withTip(
      "Een **doe-woord** zegt wat de assistent moet doen, zoals schrijf, vat samen of leg uit.",
      per(
        vul("___ de 3 hoofdpunten uit deze lange mail van de klant.\n___ deze twee offertes op prijs en levertijd.\n___ de spelling in mijn tekst, verander verder niets."),
        vul("___ de 3 hoofdpunten uit deze lange mail van mijn docent.\n___ deze twee onderwerpen voor ons groepsproject.\n___ de spelling in mijn verslag, verander verder niets."),
      ),
    ),
    per(
      geenTaak("Het is voor project Noord. De klant is erg precies en het moet snel."),
      geenTaak("Het is voor Statistiek. De docent is erg precies en het moet snel."),
    ),
    per(
      stuurBij({
        question: tips,
        context: "Je vroeg `Help me met de klantmail.` De mail van de klant staat in het gesprek. De klant vraagt of de levering een week later mag. Dat is goed.",
        options: [
          "Maak deze tips korter en zet de belangrijkste tip bovenaan.",
          "Schrijf het antwoord aan de klant: een week later lukt ons niet.",
          "Kun je het antwoord schrijven? Een week later leveren is goed.",
        ],
        correct: "c",
        results: [
          '"1. Begin met het antwoord. 2. Wees vriendelijk. 3. Sluit duidelijk af."',
          '"Beste klant, helaas kunnen we de levering niet een week later doen. Groet, [naam]"',
          '"Beste klant, geen probleem: we schuiven de levering een week op. Met vriendelijke groet, [naam]"',
        ],
        why: cWint,
      }),
      stuurBij({
        question: tips,
        context: "Je vroeg `Help me met de mail aan mijn docent.` Je wilt vragen of je je verslag een week later mag inleveren.",
        options: [
          "Maak deze tips korter en zet de belangrijkste tip bovenaan.",
          "Kun je de mail aan mijn docent schrijven? Ik vraag een maand uitstel.",
          "Schrijf de mail: ik vraag of ik een week later mag inleveren.",
        ],
        correct: "c",
        results: [
          '"1. Noem je vak. 2. Wees beleefd. 3. Stel één duidelijke vraag."',
          '"Beste [naam docent], zou ik mijn verslag een maand later mogen inleveren? Groet, [naam]"',
          '"Beste [naam docent], zou ik mijn verslag een week later mogen inleveren? Met vriendelijke groet, [naam]"',
        ],
        why: cWint,
      }),
    ),
    waarNietWaar([
      ["'Iets met een planning' is een duidelijke taak.", false, "Er staat niet of je iets wilt maken, controleren of uitgelegd krijgen."],
      ["Je kunt in één bericht ook twee taken geven, als je ze duidelijk noemt.", true, "Zet ze bijvoorbeeld als 1 en 2."],
    ]),
    withTip(
      "Context is wat er speelt. Vorm is hoe het antwoord eruitziet.",
      per(
        bouw({
          question: "Bouw de prompt. Kies bij elk vak een sterk stuk.",
          context: "Na een lang overleg wil je weten wie wat moet doen.",
          template: "Dit zijn de notulen van ons overleg.\n___.\n___.\nZet het ___.\n[plak notulen]",
          gaps: [
            ["taak", "Doe iets met de actiepunten", "Zet op een rij wie wat moet doen", "Haal de actiepunten eruit"],
            ["context", "Het is voor werk", "Ik moet morgen mijn team bijpraten", "Ik was er zelf niet bij"],
            ["vorm", "een beetje netjes neer", "in een tabel met naam, taak en datum", "in korte punten, per persoon"],
          ],
          why: "een duidelijke taak, wat er speelt en de vorm: dan hoeft de assistent niet te raden.",
        }),
        bouw({
          question: "Bouw de prompt. Kies bij elk vak een sterk stuk.",
          context: "Je hebt aantekeningen van een college en over een week is de toets.",
          template: "___ van deze aantekeningen.\n___.\nZet ___.\n[plak aantekeningen]",
          gaps: [
            ["taak", "Doe iets", "Maak 5 oefenvragen", "Maak een korte samenvatting"],
            ["context", "Het is voor school", "Ik heb over een week een toets Marketing", "Ik was niet bij het college"],
            ["vorm", "het een beetje handig neer", "de antwoorden pas onderaan", "alles in korte punten"],
          ],
          why: "een duidelijke taak, wat er speelt en de vorm: dan hoeft de assistent niet te raden.",
        }),
      ),
    ),
  ],
  remember: {
    title: "Taak",
    part: "taak",
    points: [
      { icon: "pencil", text: "De **taak** zegt wat de assistent moet doen. Begin met een doe-woord: schrijf, vergelijk, controleer of bedenk." },
      { icon: "chat", text: '"Kun je dit samenvatten?" mag ook. Het **doe-woord** staat er dan in.' },
      { icon: "target", text: '**Eén duidelijke taak** werkt beter dan "kijk hier even naar".' },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Vat deze tekst samen in 3 punten. Zet daaronder wat ik zelf moet doen.\n[plak een oefentekst; haal weg wat niet nodig is]",
    "Maak van deze aantekeningen 5 oefenvragen. Geef de antwoorden pas als ik erom vraag.\n[plak hier je aantekeningen]",
  ),
});
