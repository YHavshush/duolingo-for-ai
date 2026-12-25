import { beter, card, checkEerst, jouwBeurt, kloptDit, level, per, stuurBij, vulAan, waarNietWaar, watIsDitStuk, watMist } from "../builders";

const lezer = "zeg wat je wilt en voor wie het is. Alleen in het beste bericht kloppen de taak en de lezer allebei.";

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
    why: "toon en lengte staan er al, een rol is niet nodig. Wat je afzegt en aan wie, ontbreekt.",
  });

const stukken = (taak: string, rol: string, context: string) =>
  watIsDitStuk({
    question: "Wat is dit stuk?",
    targets: ["Rol", "Taak", "Context", "Vorm"],
    items: [
      [taak, "Taak"],
      ["In maximaal 4 zinnen.", "Vorm"],
      [rol, "Rol"],
      [context, "Context"],
    ],
    why: "wie de assistent speelt is de Rol, wat hij doet de Taak, jouw situatie de Context, lengte en opmaak de Vorm.",
  });

const halvePagina = "Je vroeg om een kort bericht en kreeg een halve pagina. Wat stuur je?";

const kort = (context: string, results: [string, string, string]) =>
  stuurBij({
    question: halvePagina,
    context,
    options: [
      "Schrijf het in 2 zinnen, met dag en tijd in de eerste zin.",
      "Schrijf het in 2 zinnen die nieuwsgierig maken.",
      "Maak het een stuk korter en houd het vriendelijk.",
    ],
    correct: "a",
    results,
    why: "noem hoe lang het mag zijn en wat erin moet blijven, anders vallen dag en tijd weg.",
  });

const mag = "het gaat over anderen. Training uitzetten is niet genoeg: eerst moet het mogen van je werk of opleiding.";

export default level({
  id: "1.check",
  title: "Sectie-check",
  cards: [card(0, "Laatste ronde van Sectie 1: er komen 8 vragen. Heb je er een fout, dan komt die terug.")],
  puzzles: [
    per(
      beter({
        question: "Welke prompt is de beste?",
        context: "Je nieuwe collega's zijn niet technisch en moeten leren printen.",
        options: [
          "Schrijf in 4 stappen hoe je print, voor de mensen van de IT-afdeling.",
          "Kun je in 4 stappen uitleggen hoe je print, voor nieuwe collega's?",
          "Kun je nieuwe collega's in 4 stappen uitleggen hoe je een printer installeert?",
        ],
        correct: "b",
        outputs: [
          '"1. Installeer de driver. 2. Stel de poort in. 3. Controleer de wachtrij. 4. Test de verbinding."',
          '"1. Zet de printer aan. 2. Kies hem op je laptop. 3. Druk op Afdrukken. 4. Haal je blad op."',
          '"1. Pak de printer uit. 2. Sluit hem aan. 3. Verbind hem met het netwerk. 4. Voeg hem toe op je laptop."',
        ],
        why: lezer,
      }),
      beter({
        question: "Welke prompt is de beste?",
        context: "Je houdt een praatje van 5 minuten voor tweedejaars.",
        options: [
          "Geef 4 openingen voor mijn praatje van 5 minuten, voor tweedejaars.",
          "Geef 4 openingen voor mijn praatje van 5 minuten, voor docenten.",
          "Geef 4 openingen voor mijn praatje van 5 minuten, zo origineel mogelijk.",
        ],
        correct: "a",
        outputs: [
          '"1. Stel een vraag aan de groep. 2. Noem een herkenbaar moment. 3. Laat één beeld zien. 4. Zeg wat ze gaan leren."',
          '"1. Noem het leerdoel. 2. Schets kort de theorie. 3. Verwijs naar eerder onderzoek. 4. Leg je methode uit."',
          '"1. Begin met een citaat. 2. Vertel een grap. 3. Laat een geluid horen. 4. Zeg eerst even niets."',
        ],
        why: lezer,
      }),
    ),
    per(
      stukken("Leg uit wat een inkooporder is.", "Je bent een geduldige uitlegger.", "Ik werk pas een week met facturen."),
      stukken("Leg uit wat een mediaan is.", "Je bent een geduldige uitlegger.", "Ik heb al lang geen wiskunde gehad."),
    ),

    per(
      afzeggen("Schrijf een korte, vriendelijke mail om iets af te zeggen."),
      afzeggen("Schrijf een kort, vriendelijk appje om iets af te zeggen."),
    ),
    vulAan({
      question: "Vul aan",
      context: 'Je plakte een vrolijk oud bericht als voorbeeld. Het antwoord begint toch met "Geachte aanwezigen". Het is voor mensen die je goed kent, en de dag is veranderd.',
      template: "Dit klinkt te ___. Neem de toon van mijn ___ over en gebruik de nieuwe ___.",
      chips: ["stijf", "voorbeeld", "dag", "lang", "rol"],
      answers: ["stijf", "voorbeeld", "dag"],
      why: "het klinkt stijf, niet lang: neem de toon van je voorbeeld over. Nieuw is alleen de dag, niet de rol.",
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
        question: "Eén zin klopt niet met de bron. Tik die aan.",
        source: "De training is dinsdag, als er minstens 8 aanmeldingen zijn. Aanmelden kan tot vrijdag daarvoor.",
        tool: "Claude",
        sentences: ["Er zijn minstens 8 aanmeldingen nodig.", "De training gaat dinsdag door.", "Je kunt je tot vrijdag daarvoor aanmelden."],
        correct: 2,
        why: "er zit een voorwaarde aan, dus het staat nog niet vast. De andere twee zinnen kloppen.",
      }),
      kloptDit({
        question: "Eén zin klopt niet met de bron. Tik die aan.",
        source: "Het oefententamen is dinsdag, als er minstens 8 aanmeldingen zijn. Aanmelden kan tot vrijdag daarvoor.",
        tool: "ChatGPT",
        sentences: ["Er zijn minstens 8 aanmeldingen nodig.", "Het oefententamen gaat dinsdag door.", "Je kunt je tot vrijdag daarvoor aanmelden."],
        correct: 2,
        why: "er zit een voorwaarde aan, dus het staat nog niet vast. De andere twee zinnen kloppen.",
      }),
    ),
    per(
      checkEerst({
        question: "Welke vraag stel je eerst?",
        context: "Je gebruikt je werkaccount. Voor een rooster wil je de vrije dagen van collega's plakken, mét namen, want die heb je nodig.",
        options: ["Mag dit van mijn werk in dit account?", "Leert de AI van wat ik in dit account plak?", "Is de lijst niet te lang om te plakken?"],
        correct: "a",
        why: mag,
      }),
      checkEerst({
        question: "Welke vraag stel je eerst?",
        context: "Je gebruikt je eigen account. Je wilt de cijfers van je groepsgenoten plakken, mét namen, om de taken te verdelen.",
        options: ["Mag dit van mijn opleiding en mijn groep?", "Leert de AI van wat ik in dit account plak?", "Is de lijst niet te lang om te plakken?"],
        correct: "a",
        why: mag,
      }),
    ),
    waarNietWaar([
      ["Weet je nog niet precies wat je wilt, dan kun je beter nog niets vragen.", false, "Laat de assistent jou eerst vragen stellen."],
      ["Een vervolgbericht is een normaal onderdeel van het werk.", true, "Het eerste antwoord is een concept."],
      ["Kloppen de namen en datums, dan kun je het doorsturen.", false, "Een voorstel kan als besluit zijn opgeschreven, of er ontbreekt iets."],
    ]),
  ],
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Ik wil deze week hulp bij [een echte taak]. Stel me eerst de vragen die je nodig hebt. Maak daarna een eerste versie.",
    "Ik wil deze week hulp bij [een echte studietaak]. Stel me eerst de vragen die je nodig hebt. Help me daarna op weg, maar laat mij het denkwerk doen.",
  ),
  outro: "Sectie 1 klaar! Je kunt nu goed vragen, bijsturen en checken. Gebruik het deze week bij een echte taak.",
});
