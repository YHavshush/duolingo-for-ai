import { beter, card, jouwBeurt, level, per, same, says, stuurBij, vulAan, watIsDitStuk } from "../builders";

const tabel = "een tabel lees je in één keer. Lopende tekst moet je eerst helemaal lezen.";

const checklist = (template: string) =>
  vulAan({
    question: "Je wilt iets korts om af te vinken, dat op één blad past. Vul de vraag aan.",
    template,
    chips: ["een checklist", "een verhaal", "7", "40", "op één A4", "als boekje"],
    answers: ["een checklist", "7", "op één A4"],
    why: "om af te vinken op één blad: een checklist, 7 punten, op één A4. Een verhaal kun je niet afvinken, en 40 punten of een boekje is te lang.",
  });

const pagina = "Claude gaf een antwoord van een hele pagina. Je leest het op je telefoon. Wat stuur je?";
const korter = "3 punten is genoeg, 10 is nog te veel. En wat vandaag moet, mag niet wegvallen.";

const stukken = (vorm: string, context: string, taak: string) =>
  watIsDitStuk({
    question: "Wat is dit stuk?",
    targets: ["Taak", "Context", "Vorm"],
    items: [
      [vorm, "Vorm"],
      [context, "Context"],
      [taak, "Taak"],
    ],
    why: "wat de assistent doet is de Taak, de achtergrond is de Context, lengte en opmaak zijn de Vorm. De volgorde maakt niet uit.",
  });

export default level({
  id: "1.4",
  title: "Kies de vorm",
  learn: "te zeggen hoe het antwoord eruit moet zien: lengte en opmaak.",
  cards: [
    card(0, "Dit is de **vorm**: hoe het antwoord eruitziet. Zeg je niets, dan kiest de assistent zelf.", {
      example: same({
        part: "vorm",
        talk: [
          { label: "Zonder vorm", ask: "Wat neem ik mee naar de camping?", answer: "Je hebt een tent en een slaapzak nodig. Handig is ook een lamp, en vergeet je kussen niet." },
          { label: "Met vorm", ask: "Wat neem ik mee naar de camping? **Een lijstje van 4.**", answer: "• Tent • Slaapzak • Lamp • Kussen", good: true },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Je wilt in een overleg in één blik laten zien hoe Noord en Zuid ervoor staan. Welke prompt is de beste?",
        source: "Noord: op schema, volgende stap ontwerp naar klant. Zuid: week achter, wacht op cijfers van de leverancier.",
        options: [
          "Zet Noord en Zuid in een tabel: project, status, volgende stap. [gegevens]",
          "Schrijf over Noord en Zuid een verhaal: status en volgende stap. [gegevens]",
          "Vat Noord en Zuid samen in één korte alinea. [gegevens]",
        ],
        correct: "a",
        outputs: [
          "| Project | Status | Volgende stap |\n|---|---|---|\n| Noord | op schema | ontwerp naar klant |\n| Zuid | week achter | wachten op cijfers leverancier |",
          '"Project Noord ligt op schema en het ontwerp gaat als volgende naar de klant. Bij Zuid is het beeld anders: …"',
          '"Noord ligt op schema, het ontwerp gaat naar de klant. Zuid loopt een week achter en wacht op cijfers."',
        ],
        why: tabel,
      }),
      beter({
        question: "Je wilt met je groep twee onderwerpen snel naast elkaar zien. Welke prompt is de beste?",
        source: "Maaltijdbezorging: veel studenten gebruiken het, maar al door veel groepen gekozen. Tweedehands kleding: actueel, maar kleinere doelgroep.",
        options: [
          "Kun je deze twee onderwerpen in een lopende tekst vergelijken? [notities]",
          "Kun je deze twee onderwerpen in een tabel zetten: voordeel, nadeel? [notities]",
          "Kun je deze twee onderwerpen kort samenvatten in vier zinnen? [notities]",
        ],
        correct: "b",
        outputs: [
          '"Maaltijdbezorging heeft als voordeel dat veel studenten het gebruiken. Daar staat tegenover dat…"',
          "| Onderwerp | Voordeel | Nadeel |\n|---|---|---|\n| Maaltijdbezorging | veel studenten gebruiken het | al door veel groepen gekozen |\n| Tweedehands kleding | actueel | kleinere doelgroep |",
          '"Maaltijdbezorging wordt veel gebruikt, maar is al door veel groepen gekozen. Tweedehands kleding is actueel. …"',
        ],
        why: tabel,
      }),
    ),
    per(
      checklist("Geef me de stappen om een nieuwe collega in te werken, als ___ van maximaal ___ punten. Ik wil het ___ kunnen afdrukken."),
      checklist("Geef me de stappen voor ons onderzoek, als ___ van maximaal ___ punten. Ik wil het ___ kunnen afdrukken."),
    ),
    per(
      stuurBij({
        question: pagina,
        context: "Over 5 minuten is je overleg. In de pagina staat: planning Zuid vandaag bijwerken, Zuid loopt een week achter, Noord is op schema.",
        options: [
          "Geef 3 korte punten, met bovenaan wat vandaag moet.",
          "Kun je 10 korte punten geven, op volgorde van de projecten?",
          "Geef 3 korte punten over de projecten, zonder acties of data.",
        ],
        correct: "a",
        results: [
          says("Claude", '"• Vandaag: planning Zuid bijwerken. • Zuid: een week achter. • Noord: op schema."'),
          says("Claude", "10 regels; de actie van vandaag staat ergens onderaan."),
          says("Claude", '"• Noord: op schema. • Zuid: week achter. • Verder geen bijzonderheden."'),
        ],
        why: korter,
      }),
      stuurBij({
        question: pagina,
        context: "Over 5 minuten begint je college. In de pagina staat: vandaag onderwerp kiezen, daarna enquête maken, daarna inleiding schrijven.",
        options: [
          "Kun je 3 korte punten geven, met bovenaan wat vandaag moet?",
          "Kun je 10 korte punten geven, op alfabet?",
          "Geef 3 korte punten over het project, zonder acties of data.",
        ],
        correct: "a",
        results: [
          says("Claude", '"• Vandaag: onderwerp kiezen. • Daarna: enquête maken. • Daarna: inleiding schrijven."'),
          says("Claude", "10 regels; de keuze van vandaag staat ergens onderaan."),
          says("Claude", '"• Er is een onderwerp nodig. • Er komt een enquête. • Er komt een inleiding."'),
        ],
        why: korter,
      }),
    ),
    per(
      stukken("In een mailtje van maximaal 80 woorden.", "Mijn collega's werken vrijdag niet allemaal.", "Vraag wie er bij de borrel is."),
      stukken("In een appje van maximaal 40 woorden.", "Niet iedereen is er vrijdag.", "Vraag wie er donderdag kan werken."),
    ),
  ],
  remember: {
    title: "Vorm",
    part: "vorm",
    points: [
      { icon: "list", text: "De **vorm** is hoe het antwoord eruitziet, zoals een lijst, tabel, mail of stappenplan." },
      { icon: "ruler", text: 'Zeg ook hoe **lang**: "maximaal 5 punten" of "ongeveer 100 woorden".' },
      { icon: "phone", text: "Denk aan **waar** je het gebruikt: op je telefoon, in een mail of op papier." },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Ik moet dit uitleggen aan mijn team: [onderwerp].\nGeef me maximaal 5 punten, elk op één regel. Ik lees het voor in een overleg.",
    "Ik moet dit snappen voor mijn toets: [onderwerp].\nGeef me een tabel met: begrip, uitleg in één zin, voorbeeld.",
  ),
});
