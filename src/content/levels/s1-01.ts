import { beter, card, jouwBeurt, level, per, same, vulAan, waarNietWaar } from "../builders";

const wieWanneer = "bij B staat erin voor wie het is, wat je vraagt en welke dag je voorstelt. Je hoeft zelf bijna niets meer in te vullen.";
const eerstVragen = "weet je het nog niet, laat de assistent dan eerst vragen stellen. Anders moet hij raden.";
const nogNiet = "Je weet nog niet precies wat je wilt. Welke vraag werkt het best?";

export default level({
  id: "1.1",
  title: "Praat als tegen een nieuwe collega",
  learn: "dat je een AI-assistent gewoon in hele zinnen kunt vragen, zoals je een slimme nieuwe collega iets vraagt.",
  cards: [
    card(0, "Vraag het zoals aan een **nieuwe collega**: slim en snel, maar die kent jou en je werk nog niet.", {
      example: same({
        talk: [
          { label: "Losse woorden", ask: "Printer stuk", answer: "Vervelend! Wat is er aan de hand, en wat wil je van mij?" },
          { label: "Hele zinnen", ask: "De printer op de gang doet het niet. Wil jij een mailtje aan de monteur schrijven?", answer: "Beste monteur, de printer op de gang doet het niet. Kunt u langskomen?", good: true },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Je wilt Sanne vragen of jullie overleg van dinsdag naar donderdag kan. Welke vraag werkt het best?",
        options: [
          "Schrijf een korte mail: ons overleg moet naar een andere dag.",
          "Schrijf Sanne een mail: kan ons overleg van dinsdag naar donderdag?",
          "Schrijf Sanne een korte mail dat ons overleg van dinsdag niet lukt.",
        ],
        correct: "b",
        outputs: [
          '"Beste [naam], ons overleg moet worden verplaatst. Welke dag past voor jou?"',
          '"Hoi Sanne, lukt het om ons overleg van dinsdag te verzetten naar donderdag? Groet, [je naam]"',
          '"Hoi Sanne, ons overleg van dinsdag gaat helaas niet lukken. Groet, [je naam]"',
        ],
        why: wieWanneer,
      }),
      beter({
        question: "Je wilt donderdag na college met Daan en Noor aan jullie project werken. Welke vraag werkt het best?",
        options: [
          "Kun je een kort appje schrijven? Ik wil met de groep aan het project.",
          "Schrijf Daan en Noor een appje: donderdag na college aan het project?",
          "Schrijf Daan en Noor een appje dat we weer verder moeten met het project.",
        ],
        correct: "b",
        outputs: [
          '"Hallo allemaal! Zullen we samen aan het project werken? Wanneer komt het jullie uit?"',
          '"Hey Daan en Noor, zullen we donderdag na college samen aan ons project werken?"',
          '"Hey Daan en Noor, we moeten weer verder met ons project. Wanneer kunnen jullie?"',
        ],
        why: wieWanneer,
      }),
    ),
    waarNietWaar([
      ["Een assistent snapt je beter als je vaste commando's gebruikt.", false, "Gewone taal werkt."],
      ["Een langere vraag met meer uitleg is vaak beter dan drie losse woorden.", true, "De assistent weet dan wat je bedoelt."],
      ["Een AI-assistent weet vanzelf waar jij werkt of wat je studeert.", false, "In een nieuw gesprek weet de assistent vooral wat jij vertelt (tenzij je een functie zoals geheugen of projecten gebruikt)."],
      ["Door een typfout snapt de assistent je vraag meestal niet.", false, "De assistent snapt je meestal toch. Namen, getallen en datums kijk je wel even na."],
    ]),
    per(
      vulAan({
        question: "Vul aan",
        context: "Morgen heb je 30 minuten overleg over project Noord. Je wilt de punten vooraf op een rij.",
        template: "Morgen heb ik een overleg dat ___ duurt. Kun je me helpen met ___ voor dat overleg? Het gaat over ___.",
        chips: ["30 minuten", "een uur", "een agenda", "een verslag", "project Noord", "project Zuid"],
        answers: ["30 minuten", "een agenda", "project Noord"],
        why: "neem de details uit de situatie over, niet andere. Dan heeft de assistent iets om mee te werken.",
      }),
      vulAan({
        question: "Vul aan",
        context: "Je bent tweedejaars. Volgende week heb je een toets Statistiek en je wilt weten wat je op welke dag leert.",
        template: "Ik ben ___ student bedrijfskunde. Volgende week heb ik een toets. Kun je me helpen met ___ voor die toets? Het vak is ___.",
        chips: ["tweedejaars", "eerstejaars", "een leerplan", "een samenvatting", "Statistiek", "Marketing"],
        answers: ["tweedejaars", "een leerplan", "Statistiek"],
        why: "neem de details uit de situatie over, niet andere. Dan heeft de assistent iets om mee te werken.",
      }),
    ),
    per(
      beter({
        question: nogNiet,
        options: [
          "Ik moet iets met onze nieuwe werktijden. Kun je eerst een paar vragen stellen?",
          "Ik moet iets met onze nieuwe werktijden. Schrijf er meteen een mail over.",
          "Ik moet iets met onze nieuwe werktijden. Doe maar wat jij het handigst vindt.",
        ],
        correct: "a",
        outputs: [
          '"Natuurlijk. 1. Wie moet dit weten? 2. Wat verandert er? 3. Wanneer moet het klaar zijn?"',
          '"Beste collega\'s, vanaf [datum] gelden nieuwe werktijden: [tijden]. …"',
          '"Ik stel voor: iedereen werkt van 9 tot 5, met een half uur pauze." (dat is een gok)',
        ],
        why: eerstVragen,
      }),
      beter({
        question: nogNiet,
        options: [
          "Ik moet iets met mijn planning. Stel me eerst een paar vragen.",
          "Ik moet iets met mijn planning. Kun je meteen een weekschema maken?",
          "Ik moet iets met mijn planning. Doe maar wat jij het handigst vindt.",
        ],
        correct: "a",
        outputs: [
          '"Natuurlijk. 1. Welke vakken heb je? 2. Wanneer zijn je toetsen? 3. Hoeveel tijd heb je?"',
          '"**Maandag:** [vak]. **Dinsdag:** [vak]. …"',
          '"Leer elke avond een uur en neem het weekend vrij." (de assistent weet niet wat er moet gebeuren)',
        ],
        why: eerstVragen,
      }),
    ),
  ],
  remember: {
    title: "Een nieuwe collega",
    points: [
      { icon: "person", text: "Gebruik **hele zinnen** en zeg wat er speelt, zoals tegen een nieuwe collega. Je hoeft geen trucjes te kennen." },
      { icon: "send", text: "In een gewone chat schrijft de assistent alleen de tekst. **Jij** kopieert die en verstuurt hem zelf." },
      { icon: "question", text: "Weet je nog niet precies wat je wilt? Laat de assistent dan **eerst vragen stellen**." },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Ik werk op kantoor en ik wil [wat je wilt doen]. Stel me eerst 3 korte vragen, zodat je me goed kunt helpen.",
    "Ik studeer [opleiding] en ik wil [wat je wilt doen]. Stel me eerst 3 korte vragen, zodat je me goed kunt helpen.",
  ),
  verify: ["Puzzel 2, stelling 3: wat de assistent weet in een nieuw gesprek (geheugen, projecten); verify per tool."],
});
