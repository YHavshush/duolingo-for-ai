import { beter, card, jouwBeurt, level, per, sorteer, vulAan, waarNietWaar } from "../builders";

const sorteerDit = (items: [string, string][]) =>
  sorteer({
    question: "Kan een gewone chat dit voor je doen?",
    targets: ["Ja, handig", "Doe je zelf"],
    items,
    why: "met taal en ideeën helpt de assistent. Wat er nu om je heen gebeurt, ziet hij niet.",
  });

export default level({
  id: "0.1",
  title: "Wat is AI eigenlijk?",
  learn: "wat we met AI bedoelen en wat een AI-assistent is.",
  cards: [
    card(0, "**AI-assistent:** een programma waar je in gewone taal tegen typt. Het schrijft terug. Je kunt vragen stellen, teksten laten maken of samen ideeën bedenken. Je hoeft niet te programmeren."),
    card(1, "**De motor erachter** is een *taalmodel*. Vakwoord: *LLM*. Dat is een programma dat tekst voorspelt, geleerd van heel veel voorbeelden. De assistent is de app eromheen. ChatGPT, Gemini, Copilot en Claude zijn assistenten."),
    card(2, "**AI is breder dan chatten.** Je spamfilter en je navigatie gebruiken vaak ook AI. Die doen één vaste taak. Een assistent is AI waar je mee praat, voor allerlei klussen. Daar gaat deze cursus over."),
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
      why: "een assistent kan soms zoeken, maar maakt vooral zelf tekst. Die tekst kan ook fout zijn.",
    }),
    waarNietWaar([
      ["Je kunt in gewoon Nederlands typen.", true, "je krijgt ook Nederlands terug."],
      ["Er bestaat maar één AI-assistent: ChatGPT.", false, "er zijn ook onder andere Gemini, Copilot en Claude."],
      ["Een taalmodel is geleerd van voorbeelden van tekst.", true, "daaruit haalt het patronen."],
      ["Een assistent kiest zijn antwoord uit een lijst met kant-en-klare teksten.", false, "hij maakt het antwoord op dat moment."],
    ]),
    vulAan({
      question: "Vul aan",
      template: "Je ___ gebruikt vaak AI voor één vaste taak. Met een ___ praat je, voor allerlei klussen. De motor daarachter is een ___.",
      chips: ["spamfilter", "assistent", "taalmodel", "website", "database"],
      answers: ["spamfilter", "assistent", "taalmodel"],
      why: "beide gebruiken AI. Een spamfilter doet één ding, met een assistent praat je over van alles.",
    }),
    per(
      sorteerDit([
        ["Van steekwoorden een mail aan Sanne maken.", "Ja, handig"],
        ["Kijken of de vergaderzaal nu vrij is, zonder koppeling (een verbinding met bijvoorbeeld je agenda).", "Doe je zelf"],
        ["Vijf namen bedenken voor de nieuwsbrief.", "Ja, handig"],
      ]),
      sorteerDit([
        ["Een lastig begrip uit Marketing laten uitleggen.", "Ja, handig"],
        ["Nagaan of Daan jullie verslag al heeft ingeleverd, zonder koppeling (een verbinding met bijvoorbeeld jullie schoolsysteem).", "Doe je zelf"],
        ["Vijf onderwerpen voor je verslag bedenken.", "Ja, handig"],
      ]),
    ),
  ],
  yourTurn: jouwBeurt(
    "Heb je al een assistent? Open een nieuw gesprek in ChatGPT, Gemini, Copilot of Claude en plak de vraag hieronder. Nog niet? Sla dit over: in het volgende level kies je er een en kun je dit alsnog doen.",
    "Leg in 3 zinnen uit wat jij bent, voor iemand die op kantoor werkt en AI nog nooit heeft gebruikt.",
    "Leg in 3 zinnen uit wat jij bent, voor een student die AI nog nooit heeft gebruikt.",
  ),
});
