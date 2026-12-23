import { beter, card, kloptDit, level, per, says, waarNietWaar } from "../builders";
import type { Tool } from "../types";

const check = (source: string, tool: Tool, sentences: string[], correct: number, why: string) =>
  kloptDit({ question: "Tik de zin die niet klopt met de bron.", source, tool, sentences, correct, why });

const citaten = (citaat: string) =>
  beter({
    question: "Je hebt een samenvatting van de tekst uit de eerste puzzel. Welke vraag helpt je het best bij het checken?",
    options: [
      "Kun je bij elk punt de zin uit mijn tekst zetten waarop het steunt?",
      "Controleer elk punt met mijn tekst en zeg daarna of het klopt.",
    ],
    correct: "a",
    outputs: [
      says("Copilot", citaat),
      says("Copilot", '"Ik heb het nagekeken: de punten komen overeen met je tekst." (je ziet niet waarom)'),
    ],
    why: "met citaten kun jij zelf snel vergelijken. Kijk ook of het citaat echt in je tekst staat.",
  });

export default level({
  id: "1.9",
  title: "Checken: klopt het?",
  learn: "een antwoord naast de bron te leggen en kleine fouten te vinden.",
  cards: [
    card(0, 'De assistent kan fouten maken die er heel normaal uitzien. Een dag, een getal, een naam. Of "we willen" wordt "we hebben besloten".'),
    card(1, "Check vooral: **namen, getallen, datums, wie wat doet**, en of iets **echt besloten** is. Jij stuurt het door, dus jij bent verantwoordelijk. Hoe groter het gevolg, hoe beter je kijkt."),
  ],
  puzzles: [
    per(
      check(
        "Overleg project Zuid. Mark stelt voor de start een week later te doen. Pieter gaat dit eerst met de klant bespreken. Fatima maakt de nieuwe planning als de klant akkoord is.",
        "Claude",
        ["Het overleg ging over project Zuid.", "De start is een week uitgesteld.", "Pieter bespreekt dit met de klant.", "Fatima maakt een nieuwe planning na akkoord."],
        2,
        "uitstel was een voorstel, geen besluit.",
      ),
      check(
        "Daan stelt voor de enquête een week later te versturen. Noor gaat dit eerst aan de docent vragen. Lisa past de planning aan als de docent het goed vindt.",
        "Copilot",
        ["Het gaat over de enquête.", "De enquête gaat een week later de deur uit.", "Noor vraagt het aan de docent.", "Lisa past de planning aan als het mag."],
        2,
        "het was een voorstel, geen besluit.",
      ),
    ),
    per(
      check(
        "In maart kwamen er 40 vragen van klanten binnen, in april 50. De meeste gingen over facturen.",
        "ChatGPT",
        ["In april kwamen er 50 vragen binnen.", "Dat zijn er 10 meer dan in maart.", "De meeste vragen gingen over facturen.", "Het aantal vragen is met 10 procent gestegen."],
        4,
        "van 40 naar 50 is 25 procent meer.",
      ),
      check(
        "Vorige week vulden 40 mensen de enquête in, deze week staat de teller op 50 in totaal. De meeste zijn tweedejaars.",
        "Claude",
        ["Er zijn nu 50 antwoorden.", "Deze week kwamen er 10 bij.", "De meeste invullers zijn tweedejaars.", "Het aantal antwoorden is met 10 procent gestegen."],
        4,
        "van 40 naar 50 is 25 procent meer.",
      ),
    ),
    per(
      check(
        "Sanne: de klant van Noord wil het ontwerp uiterlijk donderdag. Joost levert woensdag de tekeningen aan Sanne.",
        "Copilot",
        ["Joost stuurt de tekeningen naar de klant.", "De klant wil het ontwerp uiterlijk donderdag.", "Joost levert woensdag de tekeningen.", "De tekeningen gaan naar Sanne."],
        1,
        "Joost levert aan Sanne, niet aan de klant.",
      ),
      check(
        "Daan: het verslag moet uiterlijk vrijdag bij de docent zijn. Noor levert woensdag de grafieken aan Daan.",
        "ChatGPT",
        ["Noor stuurt de grafieken naar de docent.", "Het verslag moet uiterlijk vrijdag bij de docent zijn.", "Noor levert woensdag de grafieken.", "De grafieken gaan naar Daan."],
        1,
        "Noor levert aan Daan, niet aan de docent.",
      ),
    ),
    per(
      citaten("\"Start een week later: 'Mark stelt voor de start een week later te doen.' Dit is een voorstel, nog niet besloten.\""),
      citaten("\"Enquête een week later: 'Daan stelt voor de enquête een week later te versturen.' Dit is een voorstel, nog niet besloten.\""),
    ),
    waarNietWaar([
      ["Heb ik zelf de juiste bron geplakt, dan klopt de samenvatting ook.", false, "Ook dan kan een dag, naam of voorstel verschuiven."],
      ["De assistent het eigen werk laten nakijken is genoeg.", false, "Het helpt, maar jij doet de laatste controle."],
      ["Bij belangrijke cijfers kijk ik zelf in de bron.", true, "Jij stuurt ze door, dus jij bent verantwoordelijk."],
    ]),
  ],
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
