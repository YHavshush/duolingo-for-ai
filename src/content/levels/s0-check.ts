import { beter, card, checkEerst, jouwBeurt, kloptDit, level, per, stuurBij, waarNietWaar, waarTikJe, welkeFunctie } from "../builders";

const pdf = (context: string) =>
  waarTikJe({
    question: "Waar tik je?",
    context,
    hotspots: [
      ["attach", 'De "+" (paperclip)'],
      ["model-picker", "Modelkiezer"],
      ["new-chat", "Nieuwe chat"],
      ["history", "Eerdere gesprekken"],
    ],
    why: "zo voeg je bestanden toe.",
  });

const functie = (eerste: string, laatste: string) =>
  welkeFunctie({
    question: "Welke functie past?",
    targets: ["Web search", "Nieuw gesprek", "Nadenk-stand"],
    items: [
      [eerste, "Web search"],
      ["Iets heel anders vragen dan net.", "Nieuw gesprek"],
      [laatste, "Nadenk-stand"],
    ],
    why: "kies wat de taak nodig heeft.",
  });

const elkeKeer = (context: string) =>
  beter({
    question: "Welke is beter?",
    context,
    options: [
      "Elke week verder typen in hetzelfde, steeds langere gesprek.",
      "Erop rekenen dat het geheugen van de assistent het onthoudt.",
      "Die uitleg één keer bewaren, in een project of als tekst.",
    ],
    correct: "c",
    why: "zo begin je met een schoon gesprek en weet je wat de assistent meekrijgt.",
  });

const foto = (context: string) =>
  checkEerst({
    question: "Je wilt met een foto van een lijst een tabel laten maken. Er staan namen en e-mailadressen op.",
    context,
    options: [
      "Is de foto scherp genoeg om alles te lezen?",
      "Mag ik deze gegevens in dit account delen?",
      "Wil ik de tabel op naam of op volgorde van inschrijven?",
    ],
    correct: "b",
    why: "eerst of het mag. Dat hangt af van je account en de regels van je werk of opleiding.",
  });

export default level({
  id: "0.check",
  title: "Ben je klaar voor Goed vragen?",
  learn: "laten zien dat je de basis in nieuwe situaties kunt toepassen.",
  cards: [
    card(0, "**Tijd voor de check.** Je krijgt nieuwe situaties over alles uit deze sectie. Fout? Je leest waarom, en de vraag komt terug. Daarna ga je door naar **Goed vragen**."),
  ],
  puzzles: [
    per(pdf("Mark stuurt een contract als pdf. Voeg het toe."), pdf("Noor stuurt het projectplan als pdf. Voeg het toe.")),
    per(
      functie("Het nieuws van vandaag over je branche.", "Een lastige planning met veel stappen."),
      functie("Actuele cijfers over een markt.", "Een lastige statistiekopgave."),
    ),
    per(
      kloptDit({
        question: "Klopt dit?",
        source: "Pieter: de presentatie is woensdag, Sanne maakt de slides.",
        tool: "Gemini",
        sentences: ["Pieter geeft de presentatie.", "De presentatie is woensdag.", "Sanne maakt de slides."],
        correct: 1,
        why: "wie presenteert staat er niet.",
      }),
      kloptDit({
        question: "Klopt dit?",
        source: "Daan: we leveren woensdag in, Noor doet de inleiding en jij de enquête.",
        tool: "Claude",
        sentences: ["Inleveren is woensdag.", "Noor doet de inleiding.", "Jij doet de enquête.", "Daan doet de conclusie."],
        correct: 4,
        why: "de conclusie wordt niet genoemd.",
      }),
    ),
    stuurBij({
      question: "Je snapt één woord in het antwoord niet.",
      options: [
        "Wat betekent dat woord? Leg het simpel uit.",
        "Maak het hele antwoord korter en zakelijker.",
        "Schrijf je hele antwoord nog eens opnieuw.",
      ],
      correct: "a",
      results: [
        "uitleg van het woord, met een voorbeeld.",
        "het moeilijke woord kan blijven staan.",
        "de assistent weet niet wat je niet snapte.",
      ],
      why: "vraag gewoon door over wat je niet snapt.",
    }),
    waarNietWaar([
      ["Een assistent kan een bron noemen die niet bestaat.", true, "open de bron zelf."],
      ["Twee mensen met dezelfde app hebben dezelfde privacyregels.", false, "het hangt af van account, abonnement, instellingen en organisatie."],
      ["Het idee 'snel of nadenken' helpt je in meer dan één assistent.", true, "de namen verschillen, het idee blijft bruikbaar."],
    ]),
    per(
      elkeKeer("je typt elke maandag dezelfde uitleg over je team"),
      elkeKeer("je typt elke week dezelfde uitleg over je opleiding"),
    ),
    per(foto("de aanwezigheidslijst van een klantdag"), foto("de intekenlijst voor je onderzoek")),
  ],
  yourTurn: jouwBeurt(
    "Plak in ChatGPT, Gemini, Copilot of Claude:",
    "Stel me 5 korte vragen om te testen of ik snap hoe ik AI slim en veilig gebruik op kantoor. Stel ze één voor één.",
    "Stel me 5 korte vragen om te testen of ik snap hoe ik AI slim en veilig gebruik bij mijn studie. Stel ze één voor één.",
  ),
});
