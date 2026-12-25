import { beter, card, jouwBeurt, level, per, says, stuurBij, waarNietWaar, watIsDitStuk } from "../builders";

const fouten = ["Te algemeen", "Verkeerde lengte", "Verkeerde vorm", "Verkeerde toon", "Klinkt zeker, maar fout"];
const [algemeen, lengte, vorm, toon, fout] = fouten;

const herken = (items: [string, string][]) =>
  watIsDitStuk({
    question: "Wat is er mis met elk antwoord?",
    targets: fouten,
    // The answer on its own line, under what was asked.
    items: items.map(([text, fault]): [string, string] => [text.replace(" Antwoord:", "\nAntwoord:"), fault]),
    why: "leg elk antwoord naast de vraag en de bron. Kijk wat niet past, ook als het antwoord zeker klinkt.",
  });

const scherp = 'algemeen wordt scherp door jouw situatie, niet door "meer" of "andere".';
const teAlgemeen = "Het antwoord is te algemeen, ook al gaf je al iets mee. Wat stuur je?";

export default level({
  id: "1.8",
  title: "Veelgemaakte fouten herkennen",
  learn: "vijf veelvoorkomende fouten te herkennen en te herstellen.",
  cards: [
    card(0, "Vijf dingen gaan vaak mis: **te algemeen**, **verkeerde lengte**, **verkeerde vorm**, **verkeerde toon**, en **klinkt zeker, maar fout**."),
  ],
  puzzles: [
    per(
      herken([
        ['Vraag: "Tips voor ons overleg over project Zuid." Antwoord: "Zorg voor een agenda en luister goed naar elkaar."', algemeen],
        ['Vraag: "Mail aan een klant met een klacht." Antwoord: "Vervelend zeg! We kijken er even naar 🙂"', toon],
        ['Vraag: "Eén zin voor op het prikbord." Antwoord: vier alinea\'s.', lengte],
        ['Bron: "Levering op 12 mei." Antwoord: "De levering is zeker op 21 mei."', fout],
        ['Vraag: "Zet dit in een tabel." Antwoord: een doorlopende tekst.', vorm],
      ]),
      herken([
        ['Vraag: "Tips voor mijn toets Statistiek over gemiddelde en mediaan." Antwoord: "Begin op tijd en slaap goed."', algemeen],
        ['Vraag: "Mail aan mijn docent over een gemist college." Antwoord: "Hoi! Was er even niet, kun je me de stof sturen? 😊"', toon],
        ['Vraag: "Eén zin voor in de groepsapp." Antwoord: vier alinea\'s.', lengte],
        ['Bron: "Inleveren op 12 mei." Antwoord: "Je moet zeker op 21 mei inleveren."', fout],
        ['Vraag: "Zet dit in een tabel." Antwoord: een doorlopende tekst.', vorm],
      ]),
    ),
    per(
      stuurBij({
        question: teAlgemeen,
        context: 'Je vroeg `Geef ideeën voor een teamuitje met 50 mensen.` en kreeg: "Bowlen, uit eten, een escaperoom." Niet iedereen kan sporten en jullie willen kunnen praten.',
        options: [
          "Geef 3 andere ideeën voor een teamuitje met 50 mensen, met uitleg.",
          "Kun je 3 originelere ideeën geven, die niet iedereen al kent?",
          "Geef 3 ideeën zonder sport, waarbij we goed kunnen praten.",
        ],
        correct: "c",
        results: [
          '"Karten: samen racen. Museum: rondleiding. Kookworkshop: samen koken."',
          '"Boogschieten, een silent disco, suppen."',
          '"1. Proeverij op kantoor. 2. Rustige stadswandeling in kleine groepen. 3. Pubquiz."',
        ],
        why: scherp,
      }),
      stuurBij({
        question: teAlgemeen,
        context: 'Je vroeg `Geef ideeën voor ons project marketing.` en kreeg: "Social media, duurzaamheid, sport." Jullie zijn met drie en moeten zelf studenten ondervragen.',
        options: [
          "Geef 3 andere ideeën voor ons project marketing, met uitleg.",
          "Geef 3 ideeën voor Marketing over grote bedrijven in het buitenland.",
          "Kun je 2 ideeën geven die we met z'n drieën bij studenten kunnen navragen?",
        ],
        correct: "c",
        results: [
          '"Food: wat mensen eten. Mode: wat mensen dragen. Reizen: waar mensen heen gaan."',
          '"Reclame van automerken, prijzen bij techbedrijven, winkels van modeketens."',
          '"1. Hoe kiezen studenten een maaltijdbezorger? 2. Waarom kopen studenten tweedehands?"',
        ],
        why: scherp,
      }),
    ),
    beter({
      question: "ChatGPT noemt een percentage, maar jij hebt geen bron gegeven. Welk vervolgbericht is het best?",
      options: ["Waar komt dit getal vandaan? Dan open ik de bron zelf.", "Kun je dit getal nog eens controleren en opnieuw geven?", "Weet je zeker dat dit percentage klopt?"],
      correct: "a",
      outputs: [
        says("ChatGPT", '"Ik kan hier geen bron voor laten zien. Zie het als een schatting en zoek het na."'),
        says("ChatGPT", '"Ik heb het gecontroleerd: het is ongeveer 30 procent." (nog steeds zonder bewijs)'),
        says("ChatGPT", '"Ja, dit percentage klopt." (ook zonder bewijs)'),
      ],
      why: "nog een keer vragen is geen controle. Vraag waar het vandaan komt, en open die bron zelf. Krijg je een bron, kijk dan of die bestaat en het getal echt noemt.",
    }),
    waarNietWaar([
      ["Is een antwoord te algemeen, dan lost de nadenkstand dat vanzelf op.", false, "Langer nadenken helpt niet als jouw situatie ontbreekt."],
      ["Een verkeerde toon is vaak op te lossen door te zeggen wie het leest.", true, "Dan past de assistent de woorden aan die lezer aan."],
      ["Als de assistent op internet zoekt, hoef ik de bron niet meer te openen.", false, "De assistent kan de pagina verkeerd lezen of een zwakke bron kiezen."],
    ]),
  ],
  remember: {
    title: "Vijf fouten",
    points: [
      { icon: "target", text: "**Te algemeen?** Geef context. **Verkeerde lengte?** Noem een aantal." },
      { icon: "list", text: "**Verkeerde vorm?** Zeg welke je wilt. **Verkeerde toon?** Zeg wie het leest." },
      { icon: "alert", text: "**Klinkt zeker, maar fout?** Geef de bron mee, vraag wat onzeker is en check zelf." },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Geef me tips voor [werksituatie].",
    "Geef me tips voor [studiesituatie].",
    {
      text: "Kijk welke fout je ziet. Stuur dan:",
      kantoor: "Dit is te algemeen. Mijn situatie: [3 dingen]. Geef maximaal 3 tips die daarbij passen.",
      student: "Dit is te algemeen. Mijn situatie: [3 dingen]. Geef maximaal 3 tips die daarbij passen.",
    },
  ),
  verify: [
    "Puzzel 4, stelling 3: web search; verify per tool.",
    'Verify the A answer in "Welke is beter?" is a realistic example; real answers to "Where does this come from?" can also include a source that itself needs checking.',
  ],
});
