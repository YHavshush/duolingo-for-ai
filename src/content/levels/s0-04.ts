import { beter, card, jouwBeurt, kloptDit, level, per, same, says, stuurBij, vulAan, waarNietWaar } from "../builders";

const berichten =
  "Sanne: kun je de offerte voor Zuid vrijdag nakijken?\nMark: overleg Noord is verplaatst naar donderdag 10.00.\nFatima: ik mis nog jouw uren.";

const vul = (template: string, answers: string[], why: string) =>
  vulAan({
    question: "Vul aan",
    template,
    chips: ["berichten", "vraag", "begrip", "voorbeeld", "bijlage", "adres"],
    answers,
    why,
  });

export default level({
  id: "0.4",
  title: "Je eerste gesprek",
  learn: "iets nuttigs vragen en daarna doorvragen.",
  cards: [
    card(0, "Wat jij typt heet een **prompt**. Gaat het over een tekst? Plak die eronder. Oefen nu met verzonnen of onschuldige tekst.", {
      example: same({
        title: "Zo gaat een gesprek",
        talk: [
          { label: "Je eerste vraag", ask: "Schrijf een appje: ik kom een kwartier later eten.", answer: "Ik ben er een kwartier later. Begin gerust zonder mij." },
          { label: "Je vraagt door", ask: "Zeg ook dat ik het toetje meeneem.", answer: "Ik ben er een kwartier later, met het toetje! Begin gerust zonder mij." },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Welke prompt is de beste?",
        context: "Je wilt weten wie wat van je vraagt en voor wanneer.",
        source: berichten,
        options: [
          "Vat deze drie berichten samen in twee korte zinnen.",
          "Maak een lijstje: wie vraagt wat, en voor wanneer?",
          "Zet deze drie berichten op volgorde, het belangrijkste eerst.",
        ],
        correct: "b",
        outputs: [
          says("Copilot", '"Sanne en Fatima vragen iets van je. Ook is een overleg verplaatst."'),
          says("Copilot", '"• Sanne: offerte Zuid nakijken, vrijdag. • Mark: overleg Noord nu donderdag 10.00. • Fatima: jouw uren, geen datum genoemd."'),
          says("Copilot", '"1. De offerte voor Zuid. 2. Je uren. 3. Het overleg over Noord."'),
        ],
        why: "je wilde weten wie, wat en wanneer. Vraag dan precies die drie dingen.",
      }),
      beter({
        question: "Welke prompt is de beste?",
        context: "Je hoort het woord p-waarde voor het eerst.",
        options: [
          "Leg de p-waarde uit in gewone taal, met een voorbeeld.",
          "Leg de p-waarde uit in drie zinnen voor een docent statistiek.",
          "Geef de precieze definitie van de p-waarde, met de formule.",
        ],
        correct: "a",
        outputs: [
          says("ChatGPT", '"Je test twee advertenties. Stel dat ze even goed zijn. Hoe vreemd is jouw verschil dan? Dat zegt de p-waarde. Klein getal: best vreemd."'),
          says("ChatGPT", '"De p-waarde is de kans op minstens zo’n extreem resultaat onder de nulhypothese. Toets tweezijdig. Kies vooraf je alfa."'),
          says("ChatGPT", '"De formule is: p = P(|T| ≥ |t| | H₀)."'),
        ],
        why: "je hoort het woord voor het eerst. Zeg dus dat het in gewone taal moet, niet voor een kenner.",
      }),
    ),
    per(
      stuurBij({
        question: "In dit lijstje van Copilot zie je niet wat het eerst af moet. Wat stuur je?",
        source: "- Sanne: offerte Zuid nakijken, vrijdag.\n- Mark: overleg Noord, donderdag 10.00.\n- Fatima: jouw uren, geen datum genoemd.",
        options: [
          "Zet de punten op alfabet, op naam van de collega.",
          "Zet de punten op datum, de vroegste bovenaan.",
          "Maak het lijstje korter, met zo min mogelijk woorden.",
        ],
        correct: "b",
        results: [
          says("Copilot", "Copilot sorteert op naam. Wat haast heeft, zie je niet."),
          says("Copilot", "Copilot zet de punten op datum en meldt waar geen datum is."),
          says("Copilot", "Copilot kort in. De volgorde blijft gelijk."),
        ],
        why: "je wilt zien wat het eerst af moet, dus vraag om volgorde op datum. Op naam of korter lost dat niet op.",
      }),
      stuurBij({
        question: "Je snapt dit voorbeeld van Gemini niet. Wat stuur je?",
        source: "Je test twee advertenties. Stel dat ze even goed zijn. Hoe vreemd is jouw verschil dan? Dat zegt de p-waarde. Klein getal: best vreemd.",
        options: [
          "Leg hetzelfde voorbeeld nog eens uit, maar korter.",
          "Zet de formule van de p-waarde bij je voorbeeld.",
          "Geef een nieuw voorbeeld uit het dagelijks leven.",
        ],
        correct: "c",
        results: [
          says("Gemini", "Gemini geeft een kortere versie van hetzelfde."),
          says("Gemini", "Gemini voegt een formule toe. Het wordt lastiger."),
          says("Gemini", "Gemini legt het uit met een ander voorbeeld."),
        ],
        why: "je snapt juist dit voorbeeld niet. Korter of met een formule blijft het hetzelfde voorbeeld, dus vraag om een ander.",
      }),
    ),
    per(
      vul("Maak van deze ___ een lijstje met per persoon de ___.", ["berichten", "vraag"], "je wilt weten wat iedereen je vraagt. Zeg waar het lijstje over gaat en wat erin moet."),
      vul("Leg dit ___ uit in gewone taal, met een ___.", ["begrip", "voorbeeld"], "je wilt één woord snappen. Zeg wat je uitgelegd wilt hebben en wat erbij helpt."),
    ),
    per(
      kloptDit({
        question: "Eén zin staat niet in de bron. Tik die aan.",
        source: berichten,
        tool: "Claude",
        sentences: [
          "Sanne vraagt of je de offerte nakijkt.",
          "Fatima wil je uren vóór vrijdag.",
          "Het overleg Noord is donderdag om 10.00.",
        ],
        correct: 2,
        why: "Fatima noemt geen datum. De andere twee zinnen staan wel in de berichten.",
      }),
      kloptDit({
        question: "Eén zin staat niet in de bron. Tik die aan.",
        source: "Marktsegmentatie = de markt verdelen in groepen klanten met dezelfde behoeften.",
        tool: "ChatGPT",
        sentences: [
          "Je verdeelt de markt in groepen.",
          "Klanten in een groep hebben dezelfde behoeften.",
          "Segmentatie levert vaak twee keer zoveel omzet op.",
        ],
        correct: 3,
        why: "over omzet staat er niets. De andere twee zinnen staan wel in de bron.",
      }),
    ),
    waarNietWaar([
      ["In veel apps kun je een verstuurd bericht aanpassen en een nieuw antwoord krijgen.", true, "kijk bij je bericht, vaak staat er een potloodje."],
      ["Zit er een fout in je eerste vraag, dan moet je een nieuw gesprek beginnen.", false, "pas je bericht aan, of verbeter het in een volgend bericht."],
    ]),
  ],
  remember: {
    title: "De prompt",
    points: [
      { icon: "pencil", text: "Wat je typt heet een **prompt**. Gaat het over een tekst, plak die eronder." },
      { icon: "refresh", text: "De assistent leest mee wat eerder in het gesprek staat. Zeg dus wat er anders moet, of **pas je bericht aan** (vaak een potloodje)." },
      { icon: "shield", text: "Oefen nu met **verzonnen of onschuldige** tekst. In level 0.10 leer je wat je kunt delen." },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude. De namen zijn verzonnen.",
    "Maak een lijstje: wie vraagt wat, en voor wanneer? Sanne: kun je de offerte voor Zuid vrijdag nakijken? Mark: overleg Noord is verplaatst naar donderdag 10.00. Fatima: ik mis nog jouw uren.",
    "Leg de p-waarde uit alsof ik het voor het eerst hoor. Gebruik een voorbeeld uit marketing.",
    {
      text: "Typ daarna:",
      kantoor: "Zet wat het eerst af moet bovenaan.",
      student: "Geef nog een voorbeeld uit het dagelijks leven.",
    },
  ),
  verify: [
    "Onthouden: een verstuurd bericht aanpassen (potloodje).",
    "Checked 23-12-2026, sources in docs/fact-check.md: Gemini on the web can edit a sent prompt. The other tools are not confirmed.",
    "Verify per tool, app and plan whether a sent message can be edited, and what the button looks like.",
    "Puzzel 5, stelling 1: verstuurd bericht aanpassen.",
  ],
});
