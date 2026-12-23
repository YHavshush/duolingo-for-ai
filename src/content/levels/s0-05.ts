import { beter, card, jouwBeurt, kloptDit, level, per, says, vulAan, waarNietWaar, welkeFunctie } from "../builders";

const zoeken = (items: [string, string][]) =>
  welkeFunctie({
    question: 'Is *web search* nodig? Kies "Web search" of "Niet nodig".',
    targets: ["Web search", "Niet nodig"],
    items,
    why: "voor informatie van nu moet de assistent zoeken.",
  });

const eigen = "Je vraagt iets over je eigen organisatie of opleiding.";

export default level({
  id: "0.5",
  title: "Hoe werkt het eigenlijk?",
  learn: "waarom AI vlot schrijft en toch dingen fout kan hebben.",
  cards: [
    card(0, '**Tekst voorspellen.** Een taalmodel heeft patronen geleerd uit enorm veel tekst. Het bouwt een antwoord door steeds te voorspellen wat er logisch volgt. Na "Goedemorgen, hoe gaat ..." verwacht jij ook "het".'),
    card(2, "**Geen zoekmachine.** De geleerde kennis stopt op een datum. Nieuwer nieuws kent het model niet, tenzij de assistent op internet zoekt (*web search*). Een antwoord kan zeker klinken en toch verzonnen zijn. Dat heet hallucineren: de assistent verzint iets."),
  ],
  puzzles: [
    vulAan({
      question: "Vul aan",
      template: "Een taalmodel ___ wat er volgt op basis van ___ uit heel veel ___.",
      chips: ["voorspelt", "patronen", "tekst", "zoekt", "websites", "feiten"],
      answers: ["voorspelt", "patronen", "tekst"],
      why: "het maakt nieuwe zinnen en kopieert niet uit een lijst.",
    }),
    per(
      beter({
        question: eigen,
        options: [
          "Ik werk bij Bureau Noord. Hoeveel dagen per week mag ik thuiswerken?",
          "Hieronder staat ons beleid. Hoeveel dagen per week mag ik thuiswerken?",
        ],
        correct: "b",
        outputs: [
          says("ChatGPT", '"De regel van Bureau Noord ken ik niet. Kijk in het personeelshandboek."'),
          says("ChatGPT", "het aantal dagen, met de zin uit het beleid."),
        ],
        why: "geef zelf de informatie. De assistent kent jouw situatie niet vanzelf.",
      }),
      beter({
        question: eigen,
        options: [
          "Hieronder staat de opdracht. Op welke dag moet ons project binnen zijn?",
          "Ik doe Marketing in jaar 2. Op welke dag moet ons project binnen zijn?",
        ],
        correct: "a",
        outputs: [
          says("Copilot", "de datum uit de opdracht."),
          says("Copilot", '"Dat weet ik niet. Plak de opdracht, dan zoek ik de datum op."'),
        ],
        why: "geef zelf de informatie. De assistent kent jouw situatie niet vanzelf.",
      }),
    ),
    per(
      zoeken([
        ["Het nieuws van vandaag over je branche.", "Web search"],
        ["Een mail eenvoudiger schrijven.", "Niet nodig"],
        ["De prijs van een treinkaartje van nu.", "Web search"],
      ]),
      zoeken([
        ["Het nieuws van vandaag over een merk.", "Web search"],
        ["Een uitleg eenvoudiger schrijven.", "Niet nodig"],
        ["De openingstijden van de bieb deze week.", "Web search"],
      ]),
    ),
    per(
      kloptDit({
        question: "Eén zin kun je niet uit de bron halen.",
        source: "Project Zuid start in maart. Joost is projectleider en Sanne doet de planning.",
        tool: "Gemini",
        sentences: ["Zuid start in maart.", "Het budget is al goedgekeurd.", "Joost leidt het project.", "Sanne doet de planning."],
        correct: 2,
        why: "over budget zegt de bron niets.",
      }),
      kloptDit({
        question: "Eén zin kun je niet uit de bron halen.",
        source: "Maak een marketingplan, groep van 3, inleveren als pdf.",
        tool: "Claude",
        sentences: ["Je plan mag maximaal 10 pagina's zijn.", "Je maakt een marketingplan.", "Jullie zijn met z'n drieën.", "Je levert een pdf in."],
        correct: 1,
        why: "een aantal pagina's staat er niet.",
      }),
    ),
    waarNietWaar([
      ["Een zeker klinkend antwoord kan fout zijn.", true, "de toon zegt niets over de juistheid."],
      ["De assistent weet vanzelf wat vanochtend in jouw overleg is gezegd.", false, "hij moet het van jou of een koppeling krijgen."],
    ]),
  ],
  yourTurn: jouwBeurt(
    "Plak in ChatGPT, Gemini, Copilot of Claude:",
    "Wat weet je over mijn organisatie en mijn team? Zeg eerlijk wat je niet weet en wat ik je moet vertellen.",
    "Wat weet je over mijn opleiding en mijn vakken? Zeg eerlijk wat je niet weet en wat ik je moet vertellen.",
  ),
  verify: [
    "Kaart 2: kennisdatum, web search en hallucineren.",
    '"voorspelt woord voor woord" is a beginner simplification (technically tokens). Verify which free tools offer web search.',
  ],
});
