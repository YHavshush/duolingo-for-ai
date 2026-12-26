import { beter, card, jouwBeurt, level, per, same, sorteer, vulAan, waarNietWaar, withTip } from "../builders";

const sorteerDit = (items: [string, string][]) =>
  sorteer({
    question: "Kan een gewone chat dit voor je doen?",
    targets: ["Ja, handig", "Nee, doe je zelf"],
    items,
    why: "met taal en ideeën helpt de assistent. Wat er nu om je heen gebeurt, ziet hij niet.",
  });

export default level({
  id: "0.1",
  title: "Wat is AI eigenlijk?",
  learn: "wat we met AI bedoelen en wat een AI-assistent is.",
  cards: [
    card(0, "Dit is een **AI-assistent**: je typt gewoon, hij schrijft terug.\nVoor vragen, teksten en ideeën.\nWat jij typt, heet een **prompt**.", {
      example: same({
        title: "Zo praat je met AI",
        talk: [
          { label: "Een gesprek", ask: "Ik wil iets lekkers meenemen naar een borrel. Heb je een idee?", answer: "Neem een kaasplankje mee, of een bak olijven. Weet je of iedereen kaas eet?" },
        ],
      }),
    }),
    card(2, "**AI is breder dan chatten.**", {
      tiles: [
        { icon: "target", title: "Eén vaste taak", text: "Je spamfilter en je navigatie gebruiken vaak ook AI." },
        { icon: "chat", title: "Allerlei klussen", text: "Een **assistent** is AI waar je mee praat." },
      ],
      foot: "Deze cursus gaat over assistenten.",
    }),
  ],
  puzzles: [
    beter({
      question: "Welke uitleg van een AI-assistent klopt het best?",
      options: [
        "Een slimme zoekmachine die voor je de beste website zoekt en die laat zien.",
        "Een programma dat in gewone taal met je schrijft en nieuwe tekst maakt.",
        "Een programma dat alles weet en daarom altijd het goede antwoord geeft.",
      ],
      correct: "b",
      why: "een assistent weet niet alles en kan fouten maken. Soms zoekt hij iets op, maar meestal schrijft hij zelf nieuwe tekst.",
    }),
    withTip(
      "Een **taalmodel** is het programma dat de tekst van de assistent maakt.",
      waarNietWaar([
        ["Je kunt in gewoon Nederlands typen.", true, "je krijgt ook Nederlands terug."],
        ["Er bestaat maar één AI-assistent: ChatGPT.", false, "er zijn ook onder andere Gemini, Copilot en Claude."],
        ["Een taalmodel heeft geleerd van voorbeelden van tekst.", true, "daaruit haalt het patronen."],
        ["Een assistent kiest zijn antwoord uit een lijst met kant-en-klare teksten.", false, "hij maakt het antwoord op dat moment."],
      ]),
    ),
    vulAan({
      question: "Vul aan",
      template: "Je ___ gebruikt vaak AI voor één vaste taak. Met een ___ praat je, voor allerlei klussen. De motor daarachter is een ___.",
      chips: ["spamfilter", "assistent", "taalmodel", "website", "database"],
      answers: ["spamfilter", "assistent", "taalmodel"],
      why: "een spamfilter doet één ding, met een assistent praat je over van alles. Een taalmodel maakt de tekst en is geen website of database.",
    }),
    per(
      sorteerDit([
        ["Van steekwoorden een mail aan Sanne maken.", "Ja, handig"],
        ["Kijken of de vergaderzaal nu vrij is, zonder koppeling (een verbinding met bijvoorbeeld je agenda).", "Nee, doe je zelf"],
        ["Vijf namen bedenken voor de nieuwsbrief.", "Ja, handig"],
      ]),
      sorteerDit([
        ["Een lastig begrip uit Marketing laten uitleggen.", "Ja, handig"],
        ["Nagaan of Daan jullie verslag al heeft ingeleverd, zonder koppeling (een verbinding met bijvoorbeeld jullie schoolsysteem).", "Nee, doe je zelf"],
        ["Vijf onderwerpen voor je verslag bedenken.", "Ja, handig"],
      ]),
    ),
  ],
  remember: {
    title: "Je AI-assistent",
    points: [
      { icon: "chat", text: "Een **AI-assistent** is een programma waar je in gewone taal mee praat. Programmeren hoeft niet." },
      { icon: "motor", text: "De motor erachter is een **taalmodel** (vakwoord: LLM). Dat voorspelt tekst. Het heeft dat geleerd van heel veel voorbeelden. De assistent is de app eromheen." },
      { icon: "grid", text: "ChatGPT, Gemini, Copilot en Claude zijn **assistenten**. Je spamfilter gebruikt vaak ook AI, maar voor één vaste taak." },
    ],
  },
  yourTurn: jouwBeurt(
    "Heb je al een assistent? Open een nieuw gesprek in ChatGPT, Gemini, Copilot of Claude en plak de vraag hieronder. Nog niet? Sla dit over: in het volgende level kies je er een en kun je dit alsnog doen.",
    "Leg in 3 zinnen uit wat jij bent, voor iemand die op kantoor werkt en AI nog nooit heeft gebruikt.",
    "Leg in 3 zinnen uit wat jij bent, voor een student die AI nog nooit heeft gebruikt.",
  ),
});
