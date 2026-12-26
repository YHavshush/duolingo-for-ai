import { beter, card, level, per, same, says, stuurBij, vulAan, waarNietWaar, watMist } from "../builders";

const tijd = "bij 'korter' moet de assistent gokken, en alles houden past niet in de tijd. Zeg wat je wilt overhouden en hoeveel tijd er is.";

const einde = (antwoord: string) =>
  beter({
    question: "De opening van de tekst vind je goed. Het einde klinkt als reclame. Welke vervolgvraag werkt het best?",
    options: [
      "Het einde klinkt als reclame. Schrijf de hele tekst wat rustiger.",
      "De opening is goed. Kun je alleen het einde rustiger maken?",
      "Kun je een nieuwe versie maken met een beter einde?",
    ],
    correct: "b",
    outputs: ['"Zeker! Hier is een nieuwe versie…" (ook de goede opening is anders)', antwoord, '"Hier is een nieuwe versie…" (andere opening, en het einde klinkt nog als reclame)'],
    why: "zeg wat er anders moet en wat moet blijven. Vraag je alles opnieuw, dan verandert ook de goede opening.",
  });

const anders = (schreef: string) =>
  watMist({
    question: "Wat mist er?",
    context: `Copilot schreef ${schreef}. Jij antwoordt:`,
    prompt: "Kan dit anders?",
    options: ["Wat er anders moet", "De hele opdracht nog een keer", "Een nieuwe rol", "Wie ik precies ben"],
    correct: ["Wat er anders moet"],
    why: '"anders" kan van alles zijn. De opdracht of een rol herhalen zegt niet wat er moet veranderen.',
  });

const punten = (lijst: string, bron: string, ding: string) =>
  vulAan({
    question: "Maak je bericht aan de assistent af",
    context: `De assistent schreef:\n${lijst}`,
    source: bron,
    template: `Punt 1 en 3 zijn ___. Punt 2 klopt niet: ${ding} is niet maandag maar ___. Pas alleen ___ aan.`,
    chips: ["goed", "fout", "woensdag", "vrijdag", "punt 2", "punt 1"],
    answers: ["goed", "woensdag", "punt 2"],
    why: "In de mail staat woensdag, dus alleen punt 2 klopt niet. Vraag je alleen dat punt aan te passen, dan is de kans groter dat de rest blijft staan. Kijk het wel na.",
  });

export default level({
  id: "1.7",
  title: "Het eerste antwoord is een concept",
  learn: "verder te praten tot het antwoord goed is.",
  cards: [
    card(0, "Je eerste vraag is het begin van een gesprek. Niet wat je zocht? Zeg wat **goed** is en wat **anders** moet.", {
      example: same({
        talk: [
          { label: "Eerste antwoord", ask: "Bedenk een naam voor onze kookavond.", answer: "Gezellig samen koken op vrijdagavond" },
          { label: "Na bijsturen", ask: '**"Samen" is goed.** Maak het **korter en grappiger**.', answer: "Samen in de soep", good: true },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      stuurBij({
        question: "Gemini maakte een voorstel. Wat stuur je?",
        context: "Een agenda van 6 punten voor een overleg van 30 minuten, met onder andere de achterstand van Zuid, de klant van Noord en de rondvraag.",
        options: [
          "Maak de agenda wat korter, zodat die beter bij ons overleg past.",
          "Kun je 3 punten overhouden, met minuten erbij? We hebben 30 minuten.",
          "Houd alle 6 punten en zet achter elk punt 10 minuten.",
        ],
        correct: "b",
        results: [
          says("Gemini", '"Hier is een kortere agenda." (5 punten, zonder tijden)'),
          says("Gemini", '"1. Zuid: achterstand (15 min). 2. Noord: klant (10 min). 3. Rondvraag (5 min)."'),
          says("Gemini", "6 punten van 10 minuten. Samen is dat een uur."),
        ],
        why: tijd,
      }),
      stuurBij({
        question: "Gemini maakte een voorstel. Wat stuur je?",
        context: "Een planning van 6 taken voor één middag van 4 uur, met onder andere het onderwerp vastleggen, enquêtevragen maken en taken verdelen.",
        options: [
          "Kun je de planning wat korter maken, zodat die bij onze middag past?",
          "Houd 3 taken over, met minuten erbij. We hebben 4 uur.",
          "Houd alle 6 taken en zet achter elke taak 1 uur.",
        ],
        correct: "b",
        results: [
          says("Gemini", '"Hier is een kortere planning." (5 taken, zonder tijden)'),
          says("Gemini", '"1. Onderwerp vastleggen (60 min). 2. Vragen voor de enquête (120 min). 3. Taken verdelen (60 min)."'),
          says("Gemini", "6 taken van 1 uur. Samen is dat 6 uur."),
        ],
        why: tijd,
      }),
    ),
    per(
      einde('"…[zelfde opening]… Laat vrijdag even weten of je komt."'),
      einde('"…[zelfde opening]… Laat even weten of je donderdag kunt."'),
    ),
    waarNietWaar([
      ["Als het eerste antwoord tegenvalt, kan de assistent het niet.", false, "Vaak mist er iets in de vraag."],
      ["Je mag de assistent vragen om 3 versies.", true, "Dan kun je kiezen."],
      ["Na veel rondjes bijsturen kan een nieuw gesprek met een betere eerste vraag sneller zijn.", true, "Oude versies kunnen dan in de weg zitten."],
      ["Vroeg ik om alleen punt 2 aan te passen, dan hoef ik de rest niet meer te bekijken.", false, "De assistent kan ook iets anders veranderen. Kijk even."],
    ]),
    per(anders("een mail aan de klant"), anders("een mail aan je docent")),
    per(
      punten("1. Ontwerp is af.\n2. Levering is maandag.\n3. Mark belt de klant.", "In de mail staat: de levering is woensdag.", "de levering"),
      punten("1. Onderwerp is gekozen.\n2. Deadline is maandag.\n3. Daan maakt de enquête.", "In de mail staat: de deadline is woensdag.", "de deadline"),
    ),
  ],
  remember: {
    title: "Bijsturen",
    points: [
      { icon: "refresh", text: "Het eerste antwoord is een **concept**. Valt het tegen, dan is dat geen mislukking. Praat verder." },
      { icon: "target", text: 'Noem **wat** er anders moet, **hoe**, en wat moet **blijven**: "Punt 2 is goed. Maak punt 1 korter."' },
      { icon: "eye", text: "**Kijk daarna alles na.** De assistent kan ook iets anders veranderd hebben." },
    ],
  },
  yourTurn: {
    kantoor: {
      intro: "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
      prompt: "Geef me 3 versies van een korte uitnodiging voor [gelegenheid]: zakelijk, vriendelijk en grappig.",
      then: { text: "Daarna:", prompt: "Versie [nummer] vind ik het best. Maak die nog korter en zet de datum bovenaan." },
    },
    student: {
      intro: "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
      prompt: "Geef me 3 ideeën voor de titel van ons verslag over [onderwerp]: zakelijk, pakkend en als vraag.",
      then: { text: "Daarna:", prompt: "Idee [nummer] is het best. Geef daar 3 variaties op." },
    },
  },
});
