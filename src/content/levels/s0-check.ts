import { beter, card, checkEerst, jouwBeurt, kloptDit, level, per, stuurBij, waarNietWaar, waarTikJe, welkeFunctie } from "../builders";

const pdf = (context: string) =>
  waarTikJe({
    question: "Waar tik je?",
    context,
    hotspots: [
      ["attach", 'De "+" (paperclip)'],
      ["model-picker", "Modelkiezer"],
      ["new-chat", "Nieuwe chat"],
      ["history", "Eerdere gesprekken"],
    ],
    why: "met de + of paperclip voeg je bestanden toe.",
  });

const functie = (eerste: string, laatste: string) =>
  welkeFunctie({
    question: "Welke functie past?",
    targets: ["Op internet zoeken", "Nieuw gesprek", "Nadenkstand"],
    items: [
      [eerste, "Op internet zoeken"],
      ["Iets heel anders vragen dan net.", "Nieuw gesprek"],
      [laatste, "Nadenkstand"],
    ],
    why: "voor informatie van nu moet de assistent zoeken. Een ander onderwerp begint schoon in een nieuw gesprek. Veel stappen vragen om nadenken.",
  });

const elkeKeer = (context: string) =>
  beter({
    question: "Hoe gebruik je die uitleg het best opnieuw?",
    context,
    options: [
      "Elke week verder typen in hetzelfde, steeds langere gesprek.",
      "Erop rekenen dat het geheugen van de assistent het onthoudt.",
      "Die uitleg één keer bewaren, in een project of als tekst.",
    ],
    correct: "c",
    why: "een steeds langer gesprek raakt vol en op het geheugen kun je niet rekenen. Bewaar je de uitleg, dan weet je wat de assistent meekrijgt.",
  });

const foto = (context: string) =>
  checkEerst({
    question: "Je wilt met een foto van een lijst een tabel laten maken. Er staan namen en e-mailadressen op. Wat check je eerst?",
    context,
    options: [
      "Is de foto scherp genoeg om alles te lezen?",
      "Mag ik deze gegevens in dit account delen?",
      "Wil ik de tabel op naam of op volgorde van inschrijven?",
    ],
    correct: "b",
    why: "eerst of het mag, daarna pas scherpte en volgorde. Dat hangt af van je account en de regels van je werk of opleiding.",
  });

export default level({
  id: "0.check",
  title: "Klaar voor sectie 1, 'Goed vragen'?",
  learn: "laten zien dat je de basis in nieuwe situaties kunt toepassen.",
  cards: [
    card(0, "**Tijd voor de check.** Je krijgt nieuwe situaties over alles uit deze sectie. Fout? Je leest waarom, en de vraag komt terug. Daarna ga je door naar **Goed vragen**."),
  ],
  puzzles: [
    per(pdf("Mark stuurt een contract als pdf. Voeg het toe."), pdf("Noor stuurt het projectplan als pdf. Voeg het toe.")),
    per(
      functie("Is de A2 morgen dicht door werk aan de weg?", "Een lastige planning met veel stappen."),
      functie("Actuele cijfers over een markt.", "Een lastige statistiekopgave."),
    ),
    per(
      kloptDit({
        question: "Eén zin staat niet in de bron. Tik die aan.",
        source: "Pieter: de presentatie is woensdag, Sanne maakt de slides.",
        tool: "Gemini",
        sentences: ["Pieter geeft de presentatie.", "De presentatie is woensdag.", "Sanne maakt de slides."],
        correct: 1,
        why: "wie presenteert staat er niet. De andere twee zinnen wel.",
      }),
      kloptDit({
        question: "Eén zin staat niet in de bron. Tik die aan.",
        source: "Daan: we leveren woensdag in, Noor doet de inleiding en jij de enquête.",
        tool: "Claude",
        sentences: ["Inleveren is woensdag.", "Noor doet de inleiding.", "Jij doet de enquête.", "Daan doet de conclusie."],
        correct: 4,
        why: "de conclusie wordt niet genoemd. De andere zinnen staan er wel.",
      }),
    ),
    stuurBij({
      question: "Je wilt dit bedrag kunnen controleren. Wat stuur je?",
      context: 'Je vroeg wat een dagje uit voor 12 mensen kost. Je krijgt alleen: "1.380 euro."',
      options: [
        "Welke prijzen heb je gebruikt, en waar komen die vandaan?",
        "Weet je zeker dat dit het goede bedrag is?",
        "Kun je het bedrag in een nette zin zetten?",
      ],
      correct: "a",
      results: [
        '"Ik schatte 115 euro per persoon. Een bron heb ik niet." Nu weet je wat je moet opzoeken.',
        '"Ja, het klopt." Meer weet je nog niet.',
        "dezelfde schatting, netter opgeschreven.",
      ],
      why: '"weet je het zeker?" of een nette zin levert geen bewijs op. Prijzen en bronnen kun je nakijken.',
    }),
    waarNietWaar([
      ["Een assistent kan een bron noemen die niet bestaat.", true, "AI kan een bron verzinnen die echt lijkt. Open hem zelf."],
      ["Twee mensen met dezelfde app hebben dezelfde privacyregels.", false, "het hangt af van account, abonnement, instellingen en organisatie."],
      ["Een lang gesprek met het zwaarste model kan je limiet sneller opmaken.", true, "zware modellen en lange gesprekken kunnen meer van je tegoed kosten. Kies de snelle stand voor kleine klussen."],
      ["Stel je twee keer dezelfde vraag, dan krijg je precies hetzelfde antwoord.", false, "de assistent maakt het antwoord steeds opnieuw. Het kan dus anders zijn."],
    ]),
    per(
      elkeKeer("Je typt elke maandag dezelfde uitleg over je team."),
      elkeKeer("Je typt elke week dezelfde uitleg over je opleiding."),
    ),
    per(foto("Het is de aanwezigheidslijst van een klantdag."), foto("Het is de intekenlijst voor je onderzoek.")),
  ],
  yourTurn: jouwBeurt(
    "Plak in ChatGPT, Gemini, Copilot of Claude:",
    "Stel me 5 korte vragen om te testen of ik snap hoe ik AI slim en veilig gebruik op kantoor. Stel ze één voor één.",
    "Stel me 5 korte vragen om te testen of ik snap hoe ik AI slim en veilig gebruik bij mijn studie. Stel ze één voor één.",
  ),
});
