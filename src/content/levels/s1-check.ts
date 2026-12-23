import { beter, card, checkEerst, jouwBeurt, kloptDit, level, per, stuurBij, vulAan, waarNietWaar, watIsDitStuk, watMist } from "../builders";

const lezer = "de taak is in beide duidelijk, maar alleen het goede bericht noemt de juiste lezer.";

const afzeggen = (prompt: string) =>
  watMist({
    question: "Wat mist er?",
    prompt,
    options: [
      "Wat je afzegt en aan wie",
      "Hoe vriendelijk het moet klinken",
      "Hoeveel zinnen het mag zijn",
      "Welke rol de assistent moet spelen",
    ],
    correct: ["Wat je afzegt en aan wie"],
    why: "toon en lengte staan er al. De situatie niet.",
  });

const halvePagina = "Je vroeg om een kort bericht en kreeg een halve pagina.";

const kort = (context: string, results: [string, string, string]) =>
  stuurBij({
    question: halvePagina,
    context,
    options: [
      "Schrijf het in 2 zinnen, met dag en tijd in de eerste zin.",
      "Schrijf het in 2 zinnen, zonder aanhef en groet.",
      "Maak er 2 zinnen van en laat de dag en de tijd weg.",
    ],
    correct: "a",
    results,
    why: "noem hoe lang het mag zijn en wat erin moet blijven.",
  });

const mag = "het gaat over anderen. Training uitzetten is niet genoeg: eerst moet het mogen van je werk of opleiding.";

export default level({
  id: "1.check",
  title: "Sectie-check",
  cards: [card(0, "Laatste ronde van Sectie 1. Laat zien wat je kunt!")],
  puzzles: [
    per(
      beter({
        question: "Welke is beter?",
        context: "Je nieuwe collega's zijn niet technisch en moeten leren printen.",
        options: [
          "Schrijf in 4 stappen hoe je print, voor de mensen van de IT-afdeling.",
          "Kun je in 4 stappen uitleggen hoe je print, voor nieuwe collega's?",
        ],
        correct: "b",
        outputs: [
          '"1. Installeer de driver. 2. Stel de poort in. 3. Controleer de wachtrij. 4. Test de verbinding."',
          '"1. Zet de printer aan. 2. Kies hem op je laptop. 3. Druk op Afdrukken. 4. Haal je blad op."',
        ],
        why: lezer,
      }),
      beter({
        question: "Welke is beter?",
        context: "Je houdt een praatje van 5 minuten voor tweedejaars.",
        options: [
          "Geef 4 openingen voor mijn praatje van 5 minuten, voor tweedejaars.",
          "Geef 4 openingen voor mijn praatje van 5 minuten, voor docenten.",
        ],
        correct: "a",
        outputs: [
          '"1. Stel een vraag aan de groep. 2. Noem een herkenbaar moment. 3. Laat één beeld zien. 4. Zeg wat ze gaan leren."',
          '"1. Noem het leerdoel. 2. Schets kort de theorie. 3. Verwijs naar eerder onderzoek. 4. Leg je methode uit."',
        ],
        why: lezer,
      }),
    ),
    watIsDitStuk({
      question: "Wat is dit stuk?",
      targets: ["Rol", "Taak", "Context", "Vorm"],
      items: [
        ["Leg uit wat een mediaan is.", "Taak"],
        ["In maximaal 4 zinnen.", "Vorm"],
        ["Je bent een geduldige uitlegger.", "Rol"],
        ["Ik heb al lang geen wiskunde gehad.", "Context"],
      ],
      why: "vier bouwstenen, elk met een eigen werk.",
    }),
    per(
      afzeggen("Schrijf een korte, vriendelijke mail om iets af te zeggen."),
      afzeggen("Schrijf een kort, vriendelijk appje om iets af te zeggen."),
    ),
    vulAan({
      question: "Vul aan",
      template: "Neem de ___ van dit voorbeeld over, maar gebruik mijn nieuwe ___.",
      chips: ["opbouw", "informatie", "spelfouten", "bestandsnaam"],
      answers: ["opbouw", "informatie"],
      why: "het voorbeeld is voor de vorm, de inhoud komt van jou.",
    }),
    per(
      kort("Een bericht voor het prikbord. De borrel is vrijdag om 16:00.", [
        '"Vrijdag om 16:00 is de borrel. Kom je ook?"',
        '"Er is binnenkort een borrel. Kom je ook?"',
        '"Er is een borrel. Kom je ook?"',
      ]),
      kort("Een bericht voor de groepsapp. Jullie werken donderdag om 16:00 samen.", [
        '"Donderdag om 16:00 werken we samen. Ben je erbij?"',
        '"We gaan deze week samenwerken. Ben je erbij?"',
        '"We werken binnenkort samen. Ben je erbij?"',
      ]),
    ),
    per(
      kloptDit({
        question: "Klopt dit?",
        source: "De training is op dinsdag. Aanmelden kan tot vrijdag daarvoor.",
        tool: "Claude",
        sentences: ["De training is op dinsdag.", "Aanmelden is verplicht voor iedereen.", "Je kunt je tot vrijdag daarvoor aanmelden."],
        correct: 2,
        why: "dat staat nergens in de bron.",
      }),
      kloptDit({
        question: "Klopt dit?",
        source: "Het tentamen is op dinsdag. Inschrijven kan tot vrijdag daarvoor.",
        tool: "ChatGPT",
        sentences: ["Het tentamen is op dinsdag.", "Je wordt automatisch ingeschreven.", "Je kunt je tot vrijdag daarvoor inschrijven."],
        correct: 2,
        why: "dat staat nergens in de bron.",
      }),
    ),
    per(
      checkEerst({
        question: "Welke vraag stel je eerst?",
        context: "Je gebruikt je werkaccount. Voor een rooster wil je de vrije dagen van collega's plakken, mét namen, want die heb je nodig.",
        options: ["Mag dit van mijn werk in Copilot?", "Staat training uit in dit account?", "Is de lijst niet te lang om te plakken?"],
        correct: "a",
        why: mag,
      }),
      checkEerst({
        question: "Welke vraag stel je eerst?",
        context: "Je gebruikt je eigen account. Je wilt de cijfers van je groepsgenoten plakken, mét namen, om de taken te verdelen.",
        options: ["Mag dit van mijn opleiding en mijn groep?", "Staat training uit in dit account?", "Is de lijst niet te lang om te plakken?"],
        correct: "a",
        why: mag,
      }),
    ),
    waarNietWaar([
      ["Zet je Context vóór de Taak, dan wordt het antwoord slechter.", false, "De volgorde maakt weinig uit, als de stukken er zijn."],
      ["Een vervolgbericht is een normaal onderdeel van het werk.", true, "Het eerste antwoord is een concept."],
      ["Kloppen alle namen en datums, dan kan er niets meer mis zijn.", false, "Een voorstel kan als besluit zijn opgeschreven, of er ontbreekt iets."],
    ]),
  ],
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Ik wil deze week hulp bij [een echte taak]. Stel me eerst de vragen die je nodig hebt. Maak daarna een eerste versie.",
    "Ik wil deze week hulp bij [een echte studietaak]. Stel me eerst de vragen die je nodig hebt. Help me daarna op weg, maar laat mij het denkwerk doen.",
  ),
  outro: "Sectie 1 klaar! Je kunt nu goed vragen, bijsturen en checken. In Sectie 2 gebruik je dit in je eigen week.",
});
