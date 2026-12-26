import { beter, bouw, card, checkEerst, jouwBeurt, kloptDit, level, per, says, stuurBij } from "../builders";

const bronKantoor = [
  'Berichten van vorige week. Het is vandaag maandag.',
  'Sanne (ma): "Noord: het ontwerp is af. Ik wil het volgende week donderdag naar de klant sturen."',
  'Mark (di): "Zuid loopt een week achter. We wachten op cijfers van de leverancier."',
  'Fatima (wo): "Ik ben volgende week maandag en dinsdag vrij."',
  'Pieter (do): "Iemand moet maandag de planning van Zuid bijwerken. Mij lukt het niet."',
  'Joost (vr): "Ik werk maandag thuis."',
  'Sanne (vr): "De klant van Noord belt maandag om 14:00. Kun jij erbij zijn?"',
].join("\n");

const bronStudent = [
  'Aantekeningen Marketing + groepsapp; "vandaag" = dinsdag.',
  'College: "4 P\'s: product, prijs, plaats, promotie. Doelgroep = mensen die je wilt bereiken. Hoofdstuk 3 lezen voor donderdag."',
  'Daan: "Ik maak de enquête. Ik wil \'m woensdag rondsturen."',
  'Noor: "Woensdag kan ik niet."',
  'Daan: "De inleiding moet vrijdag af. Wie doet die?"',
  'Noor: "Lisa, kun jij vandaag de vragen van Daan nakijken?"',
].join("\n");

const nodig = "de goede prompt vraagt precies wat je nodig hebt, niet alles wat er gezegd is. Vraag je te weinig, dan moet je alsnog teruglezen.";

const welkAccount = (context: string) =>
  checkEerst({
    question: "Welke vraag stel je jezelf eerst?",
    context,
    options: ["Welke kopjes wil ik in het overzicht?", "Kan de assistent zoveel berichten in één keer aan?", "In welk account zit ik nu?"],
    correct: "c",
    why: "Het account bepaalt wie je berichten kan zien en welke regels gelden. De kopjes en het aantal berichten komen daarna.",
  });

const nietInBron = (source: string, sentences: string[], why: string) =>
  kloptDit({ question: "Tik op de zin die niet uit de bron komt.", source, sentences, correct: 3, why });

const waarHoort = "zeg onder welk kopje het wél hoort. Haal je het weg of kies je een fout kopje, dan klopt het overzicht nog niet.";
const waarHoortStudent = "zeg onder welk kopje het wél hoort. Haal je het weg of zet je er de verkeerde naam bij, dan klopt het overzicht nog niet.";

export default level({
  id: "1.10",
  title: "Alles samen",
  learn: "in een paar minuten een echt overzicht te maken en te checken, met alles wat je nu kunt.",
  source: per(bronKantoor, bronStudent),
  cards: [
    card(
      0,
      per(
        "Het is maandagochtend. Vorige week kwamen er veel teamberichten. Je hebt geen tijd om ze allemaal te lezen.",
        "Jij bent Lisa. Na college heb je losse aantekeningen en een volle groepsapp. Je wilt er snel grip op krijgen.",
      ),
    ),
  ],
  puzzles: [
    per(
      beter({
        question: "Je begint je week en wilt in één minuut weten waar je staat. Welke prompt is de beste?",
        options: [
          "Maak een maandagoverzicht in punten: wat elke collega meldde. Verzin niets. [berichten]",
          "Maak een maandagoverzicht in punten: wie er niet is, stand per project, mijn taken. Verzin niets. [berichten]",
          "Maak een maandagoverzicht in punten: alleen mijn taken. Verzin niets. [berichten]",
        ],
        correct: "b",
        outputs: [
          '"• Sanne: ontwerp Noord af; klant belt ma 14:00. • Mark: Zuid week achter. • Fatima: ma en di vrij. • Pieter: planning van Zuid lukt niet. • Joost: thuis."',
          '"**Niet aanwezig:** Fatima (ma en di). **Thuis:** Joost (ma). **Noord:** ontwerp af; Sanne wil het deze week donderdag versturen. **Zuid:** week achter, wacht op cijfers. **Voor jou vandaag:** 14:00 aansluiten als klant Noord belt (vraag van Sanne). **Open:** wie werkt de planning van Zuid bij?"',
          '"• 14:00 aansluiten als klant Noord belt (vraag van Sanne)."',
        ],
        why: nodig,
      }),
      beter({
        question: "Je wilt vanavond de les leren en je taken doen, zonder alles terug te lezen. Welke prompt is de beste?",
        options: [
          "Geef de les in het kort en mijn to-do's met deadlines. Ik ben A. Verzin niets. [tekst]",
          "Geef de les in het kort en alle appjes op volgorde. Ik ben A. Verzin niets. [tekst]",
          "Geef alleen mijn to-do's met deadlines. Ik ben A. Verzin niets. [tekst]",
        ],
        correct: "a",
        outputs: [
          "\"**Les:** 4 P's: product, prijs, plaats, promotie. Doelgroep: wie je wilt bereiken. **Jouw to-do's:** vandaag de vragen van Daan nakijken; voor donderdag hoofdstuk 3 lezen. **Open:** wie schrijft de inleiding (vrijdag af)?\"",
          "\"**Les:** 4 P's en doelgroep. **Appjes:** Daan maakt de enquête. Noor kan woensdag niet. Daan vraagt wie de inleiding doet. Noor vraagt of jij vandaag de vragen van Daan nakijkt.\"",
          '"Vandaag de vragen van Daan nakijken. Voor donderdag hoofdstuk 3 lezen."',
        ],
        why: nodig,
      }),
    ),
    per(
      welkAccount("Op je laptop staan een privé-account en een werkaccount van ChatGPT. Je wilt echte teamberichten plakken."),
      welkAccount("Op je laptop staan je eigen account en een account van je bijbaan. Je wilt de echte groepsapp plakken."),
    ),
    per(
      nietInBron(
        bronKantoor,
        ["Fatima is maandag en dinsdag vrij.", "Zuid wacht op cijfers van de leverancier.", "Het ontwerp van Noord is naar de klant gestuurd.", "Om 14:00 belt de klant van Noord."],
        "Sanne wil het donderdag pas sturen: het is nog maandag. De andere zinnen staan in de berichten.",
      ),
      nietInBron(
        bronStudent,
        ["Lees hoofdstuk 3 voor donderdag.", "Noor kan woensdag niet.", "Daan heeft de enquête rondgestuurd.", "De inleiding moet vrijdag af."],
        "Daan wil de enquête woensdag pas sturen, dat is nog niet gebeurd. De andere zinnen staan in de tekst.",
      ),
    ),
    per(
      stuurBij({
        question: 'Claude zet Joost bij "niet aanwezig". Je wilt wel zien dat Joost thuiswerkt. Wat stuur je?',
        options: [
          'Kun je Joost onder "thuis" zetten en de rest laten staan?',
          "Haal Joost uit het overzicht en laat de rest zo staan.",
          'Zet Joost onder "vrij" en laat de rest zo staan.',
        ],
        correct: "a",
        results: [
          says("Claude", '"**Niet aanwezig:** Fatima (ma, di). **Thuis:** Joost (ma). **Noord:** ontwerp af. **Zuid:** week achter."'),
          says("Claude", '"**Niet aanwezig:** Fatima (ma, di). **Noord:** ontwerp af. **Zuid:** week achter."'),
          says("Claude", '"**Niet aanwezig:** Fatima (ma, di). **Vrij:** Joost (ma). **Noord:** ontwerp af. **Zuid:** week achter."'),
        ],
        why: waarHoort,
      }),
      stuurBij({
        question: 'Gemini zet "enquête maken" bij jouw to-do\'s, maar Daan doet die. Je wilt wel zien dat Daan ermee bezig is. Wat stuur je?',
        options: [
          'Zet de enquête bij "anderen", met Daan erbij.',
          "Haal de enquête uit het overzicht en laat de rest zo staan.",
          "Kun je de enquête bij Noor zetten en de rest zo laten?",
        ],
        correct: "a",
        results: [
          says("Gemini", '"**Jij:** vragen nakijken, hoofdstuk 3. **Anderen:** Daan maakt de enquête. **Open:** wie doet de inleiding?"'),
          says("Gemini", '"**Jij:** vragen nakijken, hoofdstuk 3. **Open:** wie doet de inleiding?"'),
          says("Gemini", '"**Jij:** vragen nakijken, hoofdstuk 3. **Anderen:** Noor maakt de enquête. **Open:** wie doet de inleiding?"'),
        ],
        why: waarHoortStudent,
      }),
    ),
    beter({
      question: "Je wilt dit volgende week weer doen. Wat kun je het best bewaren?",
      options: ["Je goede prompt, zonder de berichten", "De berichten van vorige week, zodat je ze niet kwijtraakt"],
      correct: "a",
      why: "met een bewaarde prompt maak je volgende week snel een nieuw overzicht. De oude berichten heb je daar niet voor nodig. Je vaste achtergrond (zoals je rol en stijl) kun je ook in een project bewaren, zoals in level 0.8.",
    }),
    per(
      bouw({
        question: "Bouw je maandagprompt. Kies bij elk vak een sterk stuk.",
        context: "Een nieuwe week, een volle teamchat.",
        template: "___.\nMaak uit de berichten hieronder ___.\n___\n[plak berichten; check eerst wat mag op je werk]",
        gaps: [
          ["context", "Ik heb het druk", "Ik begin mijn werkweek en heb de teamchat niet gelezen", "Ik kom terug van vakantie en wil snel bij zijn"],
          ["vorm", "iets overzichtelijks", "een overzicht in punten, per project", "drie kopjes: afwezig, projecten, mijn taken"],
          ["resultaat", "Doe je best.", "Na het lezen weet ik wat ik vandaag moet doen.", "Verzin niets en zet bij twijfel \"navragen\"."],
        ],
        why: "zeg wat er speelt, hoe het eruit moet zien en wanneer het antwoord goed is.",
      }),
      bouw({
        question: "Bouw je studieprompt. Kies bij elk vak een sterk stuk.",
        context: "Losse aantekeningen en een volle groepsapp.",
        template: "___.\nMaak uit mijn aantekeningen en onze groepsapp ___.\n___\n[plak tekst; vervang namen door letters]",
        gaps: [
          ["context", "Ik heb het druk", "Ik ben A en werk met B en C aan een groepsproject", "Ik ben A en heb de groepsapp niet bijgehouden"],
          ["vorm", "iets overzichtelijks", "de les in 5 punten en mijn to-dolijst", "drie kopjes: les, mijn taken, open vragen"],
          ["resultaat", "Doe je best.", "Na het lezen weet ik wat ik vandaag moet doen.", "Verzin niets en zet bij twijfel \"navragen\"."],
        ],
        why: "zeg wat er speelt, hoe het eruit moet zien en wanneer het antwoord goed is.",
      }),
    ),
  ],
  remember: {
    title: "Alles samen",
    points: [
      { icon: "layers", text: "Je bouwstenen zijn **taak**, **context** en **vorm**. Als het helpt ook een rol, toon of voorbeeld. Zet ze in de volgorde die jij wilt." },
      { icon: "refresh", text: "Daarna komt **bijsturen** en **checken**." },
      { icon: "star", text: "**Bewaar** je goede prompt. Dan ben je volgende week sneller klaar." },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    'Ik begin mijn werkweek. Maak uit de berichten hieronder een maandagoverzicht met drie kopjes:\n1. Wie is er niet (alleen wie en wanneer, niet waarom)\n2. Stand per project\n3. Wat moet ik vandaag doen\nKort, in punten. Verzin niets. Zet bij twijfel "navragen".\n[plak berichten; check eerst wat mag op je werk, vervang namen door letters (A, B) en haal gevoelige informatie weg]',
    'Maak uit mijn aantekeningen en onze groepsapp:\n1. De les in maximaal 5 punten\n2. Mijn to-dolijst met deadlines\n3. Wat anderen doen en wat nog open staat\nIk ben A. Verzin niets. Zet bij twijfel "navragen".\n[plak tekst; vervang namen door letters (jij bent A, de anderen B en C) en haal privé-dingen weg]',
  ),
  verify: ["Puzzel 5 (waarom): some tools have memory, but don't rely on it: verify per tool."],
});
