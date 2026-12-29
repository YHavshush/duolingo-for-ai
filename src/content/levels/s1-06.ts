import { beter, card, jouwBeurt, level, per, same, says, stuurBij, vulAan, watMist } from "../builders";

const gewoonte = "de assistent kan jouw gewoonte niet raden, maar wel zien in een voorbeeld.";

const zoOok = (prompt: string) =>
  watMist({
    question: "Wat mist er vooral?",
    prompt,
    options: ["De nieuwe informatie", "Een tweede voorbeeld", "Een rol", "De lengte van het oude stuk"],
    correct: ["De nieuwe informatie"],
    why: "een voorbeeld toont al de vorm: nog een voorbeeld, een rol of lengte helpt niet. De nieuwe inhoud moet jij geven.",
  });

const oudeInhoud = "Claude nam uit je voorbeeld ook oude inhoud over. Wat stuur je?";
const aWint = "A zegt waar het voorbeeld voor is én geeft de juiste informatie. Alleen iets weghalen of de stijl veranderen doet dat niet.";

export default level({
  id: "1.6",
  title: "Geef een voorbeeld",
  learn: "met een voorbeeld te laten zien wat je bedoelt.",
  cards: [
    card(0, "Je eigen stijl uitleggen is lastig. Laten zien is vaak makkelijker, met een **voorbeeld**.", {
      example: same({
        part: "voorbeeld",
        talk: [
          { label: "Zonder voorbeeld", ask: "Schrijf in mijn stijl dat ik later ben.", answer: "Beste allemaal, ik ben helaas iets later aanwezig." },
          { label: "Met voorbeeld", ask: 'Schrijf dat ik later ben, zoals dit: **"Hoi! Bus gemist, tot zo 👋"**', answer: "Hoi! Ben iets later, tot zo 👋", good: true },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Welke prompt is de beste?",
        context: "Je schrijft elke vrijdag een weekbericht. Het moet klinken zoals altijd.",
        source: "Deze week: ontwerp Noord af; Zuid wacht op cijfers; vrijdag borrel.",
        options: [
          "Schrijf het weekbericht zoals ik het altijd doe, kort en gezellig. [punten]",
          'Schrijf het weekbericht zoals dit: "Hoi allen! Drie dingetjes: … Fijn weekend!" [punten]',
          "Schrijf het weekbericht in mijn eigen stijl: informeel, met een grapje. [punten]",
        ],
        correct: "b",
        outputs: [
          '"Hallo collega\'s! Deze week: het ontwerp van Noord is af, Zuid wacht op cijfers en vrijdag is de borrel. Gezellig!"',
          '"Hoi allen! Drie dingetjes: 1) Noord: ontwerp is af. 2) Zuid: we wachten op cijfers. 3) Vrijdag borrel. Fijn weekend!"',
          '"Goedemorgen toppers! Het ontwerp van Noord is af, Zuid wacht op cijfers (geduld!) en vrijdag is er borrel."',
        ],
        why: `${gewoonte} Ook 'in mijn eigen stijl' zegt niet hoe dat klinkt.`,
      }),
      beter({
        question: "Welke prompt is de beste?",
        context: "Je maakt samenvattingen in een vaste vorm.",
        source: "Doelgroep = mensen die je wilt bereiken, bijvoorbeeld studenten die eten bestellen.",
        options: [
          'Vat dit samen als: "BEGRIP – uitleg in 1 zin – voorbeeld". [aantekeningen]',
          "Kun je dit samenvatten zoals ik altijd doe, overzichtelijk? [aantekeningen]",
          "Vat dit kort en overzichtelijk samen, met kopjes. [aantekeningen]",
        ],
        correct: "a",
        outputs: [
          '"DOELGROEP – de mensen die je wilt bereiken – studenten die eten bestellen."',
          '"**In het kort:** de les ging over de doelgroep: de mensen die je wilt bereiken, zoals studenten die eten bestellen."',
          '"**Wat is het?** Mensen die je wilt bereiken. **Bijvoorbeeld?** Studenten die eten bestellen."',
        ],
        why: `${gewoonte} Ook 'kort, met kopjes' zegt niet wat jouw vaste vorm is.`,
      }),
    ),
    vulAan({
      question: "Vul aan",
      context: "Je plakt een oud bericht als voorbeeld. De afspraak is nu op donderdag.",
      template: 'Neem ___ van dit bericht over. Vervang ___ door "donderdag".',
      chips: ["de losse toon", "de oude datum", "de namen van toen", "het oude nieuws"],
      answers: ["de losse toon", "de oude datum"],
      why: "neem alleen de stijl over, niet de namen of het nieuws van toen. Wat veranderd is, zoals de datum, geef je zelf.",
    }),
    per(zoOok("[oude uitnodiging geplakt] Doe deze ook zo."), zoOok("[oude samenvatting geplakt] Doe deze ook zo.")),
    per(
      stuurBij({
        question: oudeInhoud,
        context: "In het nieuwe bericht staat nog de oude datum: vrijdag 16:00 in de kantine. De borrel is nu donderdag, zelfde tijd en plek.",
        options: [
          "Kun je het voorbeeld alleen voor de stijl gebruiken? De borrel is donderdag.",
          "Haal de oude datum weg en laat de rest van het bericht precies zo staan.",
          "Kun je het bericht opnieuw schrijven, in een andere stijl dan het voorbeeld?",
        ],
        correct: "a",
        results: [
          says("Claude", '"Hoi allen! Donderdag om 16:00 borrelen we in de kantine. Kom je ook?"'),
          says("Claude", '"Hoi allen! Om 16:00 borrelen we in de kantine. Kom je ook?"'),
          says("Claude", "een nieuwe stijl, met nog steeds de oude datum."),
        ],
        why: aWint,
      }),
      stuurBij({
        question: oudeInhoud,
        context: 'De samenvatting van de les over prijs begint met "DOELGROEP", het onderwerp van je voorbeeld.',
        source: "Prijs = wat de klant betaalt, bijvoorbeeld korting op een maaltijdbox.",
        options: [
          "Kun je het voorbeeld alleen voor de vorm gebruiken? Deze les gaat over prijs.",
          'Haal het woord "DOELGROEP" weg en laat de rest precies zo staan.',
          "Kun je de samenvatting opnieuw schrijven, in een andere vorm dan het voorbeeld?",
        ],
        correct: "a",
        results: [
          says("Claude", '"PRIJS – wat de klant betaalt – korting op een maaltijdbox."'),
          says("Claude", '"– de mensen die je wilt bereiken – studenten die eten bestellen."'),
          says("Claude", "een lopende tekst, nog steeds over de doelgroep."),
        ],
        why: aWint,
      }),
    ),
  ],
  remember: {
    title: "Voorbeeld",
    part: "voorbeeld",
    points: [
      { icon: "eye", text: "Een **voorbeeld** laat zien wat lastig uit te leggen is, zoals je stijl of je indeling." },
      { icon: "layers", text: 'Zeg wat de assistent **overneemt**: "Neem de opbouw en de toon over, niet de inhoud."' },
      { icon: "pencil", text: "Geef de **nieuwe informatie** zelf. Haal eerst namen en privé-dingen uit je voorbeeld." },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Hieronder staat een bericht dat ik eerder schreef (namen weggehaald). Neem de opbouw en toon over, niet de inhoud.\nVoorbeeld: [plak]\nNieuwe inhoud: [punten]",
    "Hieronder staat een stuk samenvatting in mijn stijl. Maak van mijn nieuwe aantekeningen hetzelfde soort samenvatting.\nVoorbeeld: [plak]\nNieuwe aantekeningen: [plak]",
  ),
});
