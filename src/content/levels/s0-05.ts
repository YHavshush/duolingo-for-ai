import { beter, card, jouwBeurt, kloptDit, level, per, same, says, vulAan, waarNietWaar, welkeFunctie } from "../builders";

const zoeken = (items: [string, string][]) =>
  welkeFunctie({
    question: "Moet de assistent hiervoor op internet zoeken?",
    targets: ["Op internet zoeken", "Niet nodig"],
    items,
    why: "voor informatie van nu moet de assistent zoeken. Herschrijven kan met de tekst die jij geeft.",
  });

const eigen = "Je vraagt iets over je eigen organisatie of opleiding. Welke vraag werkt het best?";

export default level({
  id: "0.5",
  title: "Hoe werkt het eigenlijk?",
  learn: "waarom AI vlot schrijft en toch dingen fout kan hebben.",
  cards: [
    card(0, "Jij had vast ook “het” ingevuld. Een **taalmodel** doet zoiets ook: het vult steeds aan wat er logisch volgt.", {
      example: same({
        title: "Wat komt er nu?",
        talk: [
          { label: "Maak de zin af", ask: "Goedemorgen, hoe gaat …", answer: "… **het** met je?" },
        ],
      }),
    }),
    card(2, "**Weet het model alles?** Nee.", {
      tiles: [
        { icon: "clock", title: "De kennis stopt op een datum", text: "Nieuwer nieuws kent het model niet." },
        { icon: "search", title: "Zoeken kan", text: "De assistent kan **op internet zoeken** (in apps soms *web search*)." },
        { icon: "alert", title: "Stellig is niet altijd waar", text: "Een antwoord kan toch verzonnen zijn. Dat heet **hallucineren**." },
      ],
    }),
  ],
  puzzles: [
    vulAan({
      question: "Vul aan",
      template: "Een taalmodel ___ wat er volgt op basis van ___ uit heel veel ___.",
      chips: ["voorspelt", "patronen", "tekst", "zoekt", "knoppen", "feiten"],
      answers: ["voorspelt", "patronen", "tekst"],
      why: "het zoekt geen feiten op. Het voorspelt zelf nieuwe zinnen, met patronen uit tekst.",
    }),
    per(
      beter({
        question: eigen,
        options: [
          "Ik werk bij Bureau Noord. Hoeveel dagen per week mag ik thuiswerken?",
          "Hieronder staat ons beleid. Hoeveel dagen per week mag ik thuiswerken?",
          "Hoeveel dagen per week mogen mensen op kantoor meestal thuiswerken?",
        ],
        correct: "b",
        outputs: [
          says("ChatGPT", '"De regel van Bureau Noord ken ik niet. Kijk in het personeelshandboek."'),
          says("ChatGPT", '"Twee dagen per week. Dat staat in jullie beleid, bij punt 3."'),
          says("ChatGPT", '"Vaak twee of drie dagen per week." (misschien niet jullie regel)'),
        ],
        why: "alleen zeggen wie je bent, of vragen wat 'meestal' geldt, is niet genoeg: plak zelf de informatie. De assistent kent jouw situatie niet vanzelf.",
      }),
      beter({
        question: eigen,
        options: [
          "Hieronder staat de opdracht. Op welke dag moet ons project binnen zijn?",
          "Ik doe Marketing in jaar 2. Op welke dag moet ons project binnen zijn?",
          "Op welke dag moeten projecten voor Marketing meestal binnen zijn?",
        ],
        correct: "a",
        outputs: [
          says("Copilot", '"Vrijdag 12 juni. Dat staat onderaan de opdracht."'),
          says("Copilot", '"Dat weet ik niet. Plak de opdracht, dan zoek ik de datum op."'),
          says("Copilot", '"Vaak in de laatste week van het blok." (misschien niet jullie datum)'),
        ],
        why: "alleen zeggen wie je bent, of vragen wat 'meestal' geldt, is niet genoeg: plak zelf de informatie. De assistent kent jouw situatie niet vanzelf.",
      }),
    ),
    per(
      zoeken([
        ["Het nieuws van vandaag over je branche.", "Op internet zoeken"],
        ["Een mail eenvoudiger schrijven.", "Niet nodig"],
        ["De prijs van een treinkaartje van nu.", "Op internet zoeken"],
      ]),
      zoeken([
        ["Het nieuws van vandaag over een merk.", "Op internet zoeken"],
        ["Een uitleg eenvoudiger schrijven.", "Niet nodig"],
        ["De openingstijden van de bieb deze week.", "Op internet zoeken"],
      ]),
    ),
    per(
      kloptDit({
        question: "Eén zin staat niet in de bron. Tik die aan.",
        source: "Project Zuid start in maart. Joost is projectleider en Sanne doet de planning.",
        tool: "Gemini",
        sentences: ["Zuid start in maart.", "Het budget is al goedgekeurd.", "Joost leidt het project.", "Sanne doet de planning."],
        correct: 2,
        why: "over budget zegt de bron niets. De andere zinnen staan er wel.",
      }),
      kloptDit({
        question: "Eén zin staat niet in de bron. Tik die aan.",
        source: "Maak een marketingplan, groep van 3, inleveren als pdf.",
        tool: "Claude",
        sentences: ["Je plan mag maximaal 10 pagina's zijn.", "Je maakt een marketingplan.", "Jullie zijn met z'n drieën.", "Je levert een pdf in."],
        correct: 1,
        why: "hoeveel pagina's het mag zijn, staat er niet. De andere zinnen staan er wel.",
      }),
    ),
    waarNietWaar([
      ["Een zeker klinkend antwoord kan fout zijn.", true, "de toon zegt niets over de juistheid."],
      ["De assistent weet vanzelf wat vanochtend in jouw overleg is gezegd.", false, "hij moet het van jou of een koppeling krijgen."],
    ]),
  ],
  remember: {
    title: "Voorspellen",
    points: [
      { icon: "chat", text: "Een taalmodel **voorspelt** steeds wat er logisch volgt, met patronen uit enorm veel tekst. Het is geen zoekmachine." },
      { icon: "search", text: "Zijn kennis stopt op een datum. Voor nieuws van nu moet de assistent **op internet zoeken** (web search)." },
      { icon: "alert", text: "Een antwoord kan zeker klinken en toch verzonnen zijn. Dat heet **hallucineren**." },
    ],
  },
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
