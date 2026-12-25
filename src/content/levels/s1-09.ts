import { beter, card, kloptDit, level, per, same, says, waarNietWaar } from "../builders";
import type { Tool } from "../types";

const check = (source: string, tool: Tool, sentences: string[], correct: number, why: string) =>
  kloptDit({ question: "Tik op de zin die niet klopt met de bron.", source, tool, sentences, correct, why });

const [bronKantoor, bronStudent] = [
  "Overleg project Zuid. Mark stelt voor de start een week later te doen. Pieter gaat dit eerst met de klant bespreken. Fatima maakt de nieuwe planning als de klant akkoord is.",
  "Daan stelt voor de enquête een week later te versturen. Noor gaat dit eerst aan de docent vragen. Lisa past de planning aan als de docent het goed vindt.",
];

const citaten = (source: string, citaat: string, korter: string) =>
  beter({
    question: "De assistent vatte deze tekst samen. Welke vraag helpt je het best bij het checken?",
    source,
    options: [
      "Kun je bij elk punt de zin uit mijn tekst zetten waarop het steunt?",
      "Controleer elk punt met mijn tekst en zeg daarna of het klopt.",
      "Maak de samenvatting korter, dan hoef ik minder te checken.",
    ],
    correct: "a",
    outputs: [
      says("Copilot", citaat),
      says("Copilot", '"Ik heb het nagekeken: de punten komen overeen met je tekst." (je ziet niet waarom)'),
      says("Copilot", korter),
    ],
    why: "met citaten kun jij zelf snel vergelijken. Kijk ook of het citaat echt in je tekst staat. Korter is niet veiliger: dan valt vaak juist weg wat nog niet zeker is.",
  });

export default level({
  id: "1.9",
  title: "Checken: klopt het?",
  learn: "een antwoord naast de bron te leggen en kleine fouten te vinden.",
  cards: [
    card(0, "De assistent kan fouten maken die er heel normaal uitzien. Een dag, een getal of een naam is dan **net anders**.", {
      example: same({
        talk: [
          { label: "De assistent vat iets samen", ask: 'Vat samen: "Het feest is zaterdag om **14:00**. Lisa haalt de taart, Tim de drankjes."', answer: "Zaterdag om **16:00** is het feest. Lisa zorgt voor de taart en Tim voor de drankjes." },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      check(
        "Sanne: de klant van Noord wil het ontwerp uiterlijk donderdag. Joost levert woensdag de tekeningen aan Sanne.",
        "Copilot",
        ["Joost stuurt de tekeningen naar de klant.", "De klant wil het ontwerp uiterlijk donderdag.", "Joost levert woensdag de tekeningen.", "De tekeningen gaan naar Sanne."],
        1,
        "Joost levert aan Sanne, niet aan de klant. De andere zinnen staan zo in de bron.",
      ),
      check(
        "Daan: het verslag moet uiterlijk vrijdag bij de docent zijn. Noor levert woensdag de grafieken aan Daan.",
        "ChatGPT",
        ["Noor stuurt de grafieken naar de docent.", "Het verslag moet uiterlijk vrijdag bij de docent zijn.", "Noor levert woensdag de grafieken.", "De grafieken gaan naar Daan."],
        1,
        "Noor levert aan Daan, niet aan de docent. De andere zinnen staan zo in de bron.",
      ),
    ),
    per(
      check(
        "In maart kwamen er 40 vragen van klanten binnen, in april 50. De meeste gingen over facturen.",
        "ChatGPT",
        ["In april kwamen er 50 vragen binnen.", "Dat zijn er 10 meer dan in maart.", "De meeste vragen gingen over facturen.", "Het aantal vragen is met 10 procent gestegen."],
        4,
        "er kwamen er 10 bij: een kwart van 40, dus 25 procent. De andere zinnen kloppen.",
      ),
      check(
        "Vorige week vulden 40 mensen de enquête in, deze week staat de teller op 50 in totaal. De meeste zijn tweedejaars.",
        "Claude",
        ["Er zijn nu 50 antwoorden.", "Deze week kwamen er 10 bij.", "De meeste invullers zijn tweedejaars.", "Het aantal antwoorden is met 10 procent gestegen."],
        4,
        "er kwamen er 10 bij: een kwart van 40, dus 25 procent. De andere zinnen kloppen.",
      ),
    ),
    per(
      check(
        bronKantoor,
        "Claude",
        ["Het overleg ging over project Zuid.", "De start is een week uitgesteld.", "Pieter bespreekt dit met de klant.", "Fatima maakt een nieuwe planning na akkoord."],
        2,
        "uitstel was een voorstel, geen besluit. De andere zinnen kloppen.",
      ),
      check(
        bronStudent,
        "Copilot",
        ["Het gaat over de enquête.", "De enquête gaat een week later de deur uit.", "Noor vraagt het aan de docent.", "Lisa past de planning aan als het mag."],
        2,
        "het was een voorstel, geen besluit. De andere zinnen kloppen.",
      ),
    ),
    per(
      citaten(bronKantoor, "\"Start een week later: 'Mark stelt voor de start een week later te doen.' Dit is een voorstel, nog niet besloten.\"", '"Het project start een week later." (nu lijkt het al besloten)'),
      citaten(bronStudent, "\"Enquête een week later: 'Daan stelt voor de enquête een week later te versturen.' Dit is een voorstel, nog niet besloten.\"", '"De enquête gaat een week later weg." (nu lijkt het al besloten)'),
    ),
    waarNietWaar([
      ["Heb ik zelf de juiste bron geplakt, dan klopt de samenvatting ook.", false, "Ook dan kan de samenvatting een dag, naam of voorstel veranderen."],
      ["Kijkt de assistent zijn eigen werk na, dan is het goed gecontroleerd.", false, "Het helpt, maar jij doet de laatste controle."],
      ["Vraag je 'dit klopt toch?', dan krijg je een betrouwbare controle.", false, "De assistent praat je soms na. Vraag liever wat er níet klopt."],
      ["Bij belangrijke cijfers kijk ik zelf in de bron.", true, "Jij stuurt ze door, dus jij bent verantwoordelijk."],
    ]),
  ],
  remember: {
    title: "Checken",
    points: [
      { icon: "search", text: "Leg het antwoord naast de **bron**. Check namen, getallen, datums en wie wat doet." },
      { icon: "question", text: "Kijk ook of iets echt **besloten** is, of alleen voorgesteld." },
      { icon: "check", text: "Jij stuurt het door, dus jij bent **verantwoordelijk**. Hoe groter het gevolg, hoe beter je kijkt." },
    ],
  },
  yourTurn: {
    kantoor: {
      intro: "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
      prompt: 'Vat deze tekst samen in 5 punten. Zet bij elk punt de zin uit de tekst waar je het op baseert. Schrijf "niet zeker" als iets niet duidelijk is.\n[plak een oefentekst; haal weg wat niet nodig is]',
      then: { text: "Daarna: check zelf 2 punten in de tekst." },
    },
    student: {
      intro: "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
      prompt: "Vat de tekst hieronder samen in 5 zinnen. Zet bij elke zin de regel uit mijn tekst waarop die steunt.\n[plak je dictaat of aantekeningen; haal namen weg]",
      then: { text: "Daarna: check zelf 2 zinnen in je tekst." },
    },
  },
});
