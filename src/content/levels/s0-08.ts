import { beter, card, checkEerst, jouwBeurt, level, per, same, says, sorteer, stuurBij, waarNietWaar, withTip } from "../builders";

const nieuwGesprek = "Je was bezig met een klus. Nu wil je iets heel anders. Waar begin je?";

const [vast, los] = ["Vaste achtergrond", "Per gesprek"];

const context = (items: [string, string][]) =>
  sorteer({
    question: "Wat bewaar je, en wat geef je elke keer apart mee?",
    context: "Vaste achtergrond is jouw situatie en hoe je antwoorden wilt.",
    targets: [vast, los],
    items,
    why: "vraag jezelf: is dit over een paar weken nog zo, en heb ik het vaker nodig?",
  });

const delen = (situatie: string) =>
  checkEerst({
    question: "Je wilt een bestand met je eigen notities toevoegen aan een gedeeld project. Wat check je eerst?",
    context: situatie,
    options: ["Heb ik deze notities zelf getypt?", "Wie kan dit bestand hier straks lezen?", "Staat het project op de juiste naam?"],
    correct: "b",
    why: "wie het typte of hoe het heet, doet er minder toe: anderen kunnen het mogelijk zien. Haal eerst weg wat niet voor hen is.",
  });

export default level({
  id: "0.8",
  title: "Wat onthoudt AI?",
  learn: "wat werkgeheugen, geheugen en projecten zijn, en wanneer je opnieuw begint.",
  cards: [
    card(0, "Dit is het **werkgeheugen**: de assistent ziet jouw berichten, je bestanden en zijn antwoorden in dit gesprek. Net een bureau: er past veel op, maar niet oneindig.", {
      example: same({
        talk: [
          { label: "In hetzelfde gesprek", ask: "Hoe laat begint het feest ook alweer?", answer: "Om acht uur, dat schreef je net." },
          { label: "In een nieuw gesprek", ask: "Hoe laat begint het feest ook alweer?", answer: "Dat weet ik niet. Over welk feest gaat het?" },
        ],
      }),
    }),
    card(3, "**Een project.** Bewaart vaste instructies, bestanden en gesprekken bij elkaar.", {
      asOf: "23-12-2026",
      tiles: [
        { icon: "folder", title: "Zo heet het", text: "ChatGPT en Claude: *Projects*. Copilot: *Workspaces* (soms nog *Notebooks*). Gemini: *Notebooks*." },
        { icon: "lock", title: "Niet elk account heeft dit", text: "Bewaar je achtergrond dan als tekst en plak die in een nieuw gesprek." },
        { icon: "person", title: "Deel je een project?", text: "Vraag: wie kan erbij, en wat mag van werk of opleiding?" },
      ],
    }),
  ],
  puzzles: [
    per(
      beter({
        question: nieuwGesprek,
        context: "Je werkte aan een klantmail en wilt nu een uitje plannen.",
        options: [
          "In hetzelfde gesprek, zodat je jezelf niet opnieuw hoeft uit te leggen.",
          "In een nieuw gesprek, zodat de klantmail niet meespeelt bij het uitje.",
          "In hetzelfde gesprek, en je typt erbij: vergeet de klantmail.",
        ],
        correct: "b",
        why: 'één onderwerp per gesprek houdt het helder. Ook als je "vergeet dat" typt, blijft het oude in het gesprek staan.',
      }),
      beter({
        question: nieuwGesprek,
        context: "Je vroeg uitleg over statistiek en wilt nu een recept.",
        options: [
          "In een nieuw gesprek, zodat statistiek niet meespeelt bij het recept.",
          "In hetzelfde gesprek, zodat je jezelf niet opnieuw hoeft uit te leggen.",
          "In hetzelfde gesprek, en je typt erbij: vergeet statistiek.",
        ],
        correct: "a",
        why: 'één onderwerp per gesprek houdt het helder. Ook als je "vergeet dat" typt, blijft het oude in het gesprek staan.',
      }),
    ),
    stuurBij({
      question: "Het gesprek is heel lang en Copilot haalt dingen door elkaar. Je wilt fris verder. Wat stuur je eerst?",
      options: [
        "Let beter op wat ik eerder in dit gesprek zei.",
        "Herhaal alles wat we tot nu toe hebben besproken.",
        "Vat onze belangrijkste afspraken kort samen.",
      ],
      correct: "c",
      results: [
        "het gesprek wordt alleen nog langer.",
        "veel tekst, de verwarring blijft.",
        "een kort lijstje. Controleer het en plak het in een nieuw gesprek.",
      ],
      why: "'let beter op' of alles herhalen maakt het gesprek alleen langer. Laat samenvatten, controleer dat en plak het in een nieuw gesprek.",
    }),
    per(
      context([
        ["Mijn team doet de projecten Noord en Zuid.", vast],
        ["Schrijf kort en zonder vaktaal.", vast],
        ["De klantmail die ik nu beantwoord.", los],
        ["Mark is deze vrijdag vrij.", los],
      ]),
      context([
        ["Ik zit in jaar 2 van bedrijfskunde.", vast],
        ["Leg begrippen uit met een voorbeeld.", vast],
        ["De alinea die ik nu herschrijf.", los],
        ["Donderdag moet hoofdstuk 3 uit zijn.", los],
      ]),
    ),
    waarNietWaar([
      ["Je kunt erop rekenen dat de assistent in een nieuw gesprek weet wat 'punt 2' van net was.", false, "dat punt staat in het oude gesprek."],
      ["Een assistent kan soms iets onthouden uit een eerder gesprek.", true, "dat heet geheugen, in het Engels memory. Kijk in de instellingen of het aan staat."],
      ["Zonder projecten kun je je achtergrond niet bewaren.", false, "bewaar hem als tekst en plak die in een nieuw gesprek."],
      ["Een project bewaart instructies en bestanden, zodat je ze in een nieuw gesprek weer hebt.", true, "je hoeft ze niet opnieuw te geven."],
    ]),
    withTip(
      "**Vaste instructies** stel je één keer in. De assistent gebruikt ze ook in nieuwe gesprekken.",
      per(
        beter({
          question: "Welke vaste instructie werkt over een maand nog?",
          context: "Je stelt vandaag een vaste instructie in. Een maand later vraag je hulp bij je weekbericht.",
          options: ["Ons team doet de projecten Noord en Zuid. Antwoord in punten.", "Project Zuid loopt nu een week achter. Antwoord in punten.", "Schrijf net zo kort als gisteren. Antwoord in punten."],
          correct: "a",
          outputs: [
            says("Claude", '"Maak een kopje voor Noord en een kopje voor Zuid."'),
            says("Claude", '"Begin met Zuid, want dat loopt een week achter." (misschien niet meer waar)'),
            says("Claude", '"Welk bericht van gisteren bedoel je?"'),
          ],
          why: "nieuws van deze week geef je in het gesprek zelf. En 'gisteren' is over een maand een andere dag.",
        }),
        beter({
          question: "Welke vaste instructie werkt over een maand nog?",
          context: "Je stelt vandaag een vaste instructie in. Een maand later vraag je waar je die dag mee moet beginnen.",
          options: ["Daan wil woensdag de enquête versturen. Antwoord in punten.", "Ik doe met twee anderen een project marketing. Antwoord in punten.", "Leg het net zo uit als gisteren. Antwoord in punten."],
          correct: "b",
          outputs: [
            says("Gemini", '"Kijk de enquête na voordat Daan die woensdag verstuurt." (misschien al gebeurd)'),
            says("Gemini", '"Welk deel van jullie project moet het eerst af?"'),
            says("Gemini", '"Welk gesprek van gisteren bedoel je?"'),
          ],
          why: "nieuws van deze week geef je in het gesprek zelf. En 'gisteren' is over een maand een andere dag.",
        }),
      ),
    ),
    per(
      delen("Collega's kunnen het project openen. De notities gaan over klanten."),
      delen("Daan en Noor kunnen het openen. De notities gaan over je groepsgenoten."),
    ),
  ],
  remember: {
    title: "Wat AI onthoudt",
    points: [
      { icon: "chat", text: "Nieuw onderwerp? Begin een **nieuw gesprek**. Het werkgeheugen (vakwoord: context window) is niet oneindig." },
      { icon: "clock", text: "Reken niet op het **geheugen** tussen gesprekken. Geef belangrijke dingen zelf mee, of stel vaste instructies in, zoals: antwoord kort." },
      { icon: "folder", text: "Een **project** bewaart instructies en bestanden bij elkaar. Heb je dat niet, bewaar je achtergrond dan als tekst. Kijk bij delen wie erbij kan." },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude. Bewaar het resultaat in een project of bij je vaste instructies. Kan dat niet? Bewaar het als tekst.",
    "Maak van dit een korte vaste achtergrond die ik kan hergebruiken. Mijn rol: [rol]. Mijn team doet: [werk, zonder namen]. Zo wil ik antwoorden: [stijl]. Verzin niets.",
    "Maak van dit een korte vaste achtergrond die ik kan hergebruiken. Ik studeer: [opleiding en jaar]. Mijn project gaat over: [onderwerp, zonder namen]. Zo wil ik uitleg: [stijl]. Verzin niets.",
  ),
  verify: [
    "Checked 23-12-2026, sources in docs/fact-check.md: ChatGPT Projects on all plans; Claude Projects on all plans (free: up to 5); Gemini Notebooks hold instructions, sources and chats; Copilot Notebooks are being renamed to Workspaces, so some accounts still show the old name.",
    "Still to verify: Gemini Notebooks and Copilot Workspaces on free accounts in the Netherlands, and Gemini Notebooks on work and school accounts.",
    "Onthouden: memory checked for Claude and ChatGPT (also free). Still to verify: memory in Gemini and Copilot, and account-wide instructions per tool and plan.",
  ],
});
