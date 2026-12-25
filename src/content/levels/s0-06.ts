import { beter, card, jouwBeurt, kloptDit, level, per, same, sorteer, stuurBij, waarNietWaar } from "../builders";

const [nalezen, opzoeken] = ["Weinig risico: even nalezen", "Opzoeken in de bron"];

const risico = (items: [string, string][]) =>
  sorteer({
    question: "Hoe controleer je het antwoord?",
    targets: [nalezen, opzoeken],
    items,
    why: "je eigen tekst en ideeën beoordeel je zelf. Feiten en cijfers die je niet zelf gaf, zoek je op.",
  });

const som = (uitkomst: string) =>
  stuurBij({
    question: `Je wilt zelf kunnen nagaan of een ${uitkomst} klopt. Wat stuur je?`,
    options: ["Reken dit nog eens na en geef de uitkomst.", "Controleer zelf of jouw uitkomst klopt.", "Laat de som stap voor stap zien."],
    correct: "c",
    results: [
      "misschien een ander getal, maar je ziet niet hoe.",
      '"Ja, het klopt" of een nieuw getal. Nakijken kun je het niet.',
      "de getallen staan onder elkaar. Jij rekent mee.",
    ],
    why: "nog een keer vragen geeft weer alleen een uitkomst. Met de stappen erbij kun jij meerekenen.",
  });

const makkelijk = "Welke taak kun je controleren zonder iets op te zoeken?";

export default level({
  id: "0.6",
  title: "Wat kan AI goed, en wat niet?",
  learn: "kiezen welke taken je aan AI geeft en wat je zelf controleert.",
  cards: [
    card(0, "AI is sterk in **taal en meedenken**: schrijven, herschrijven, samenvatten, uitleggen, ideeën bedenken en structuur maken.", {
      example: same({
        title: "Hier is AI goed in",
        talk: [
          { label: "Van steekwoorden naar een mail", ask: "Maak hier een nette mail van: vrijdag later, trein, begin zonder mij.", answer: "Hoi allemaal, vrijdag kom ik iets later door de trein. Begin gerust zonder mij. Tot dan!" },
        ],
      }),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: makkelijk,
        options: ["Noem de belastingregel voor reiskosten, met het juiste bedrag.", "Noem tien titels voor onze nieuwsbrief over de zomer.", "Noem drie cijfers over thuiswerken voor in onze nieuwsbrief."],
        correct: "b",
        why: "een zwakke titel zie je meteen. Een fout bedrag of cijfer niet, dat moet je opzoeken.",
      }),
      beter({
        question: makkelijk,
        options: ["Noem tien onderwerpen voor mijn opdracht over marketing.", "Noem drie boeken over marketing, met schrijver en jaartal.", "Noem het percentage studenten met een bijbaan, voor mijn inleiding."],
        correct: "a",
        why: "een zwak onderwerp zie je meteen. Of een boek bestaat of een percentage klopt, zie je niet: dat moet je opzoeken.",
      }),
    ),
    per(
      risico([
        ["Je eigen uitnodiging vriendelijker maken", nalezen],
        ["Ideeën voor het teamuitje", nalezen],
        ["Het totaalbedrag op een offerte", opzoeken],
        ["Een wetsartikel dat de assistent noemt", opzoeken],
      ]),
      risico([
        ["Je eigen alinea soepeler maken", nalezen],
        ["Titels voor je groepsproject", nalezen],
        ["Een bronvermelding voor je verslag", opzoeken],
        ["Een percentage dat de assistent noemt", opzoeken],
      ]),
    ),
    per(
      kloptDit({
        question: "Reken mee. Eén zin is fout. Tik die aan.",
        source: "Zaal 200 euro, lunch 150 euro, drukwerk 50 euro.",
        tool: "ChatGPT",
        sentences: ["Samen is het 450 euro.", "Er zijn drie kostenposten.", "De zaal is de grootste post."],
        correct: 1,
        why: "het is 400 euro, niet 450. De andere twee zinnen kloppen.",
      }),
      kloptDit({
        question: "Reken mee. Eén zin is fout. Tik die aan.",
        source: "Cijfers: 6, 7 en 8, alle even zwaar.",
        tool: "Gemini",
        sentences: ["Er zijn drie cijfers.", "Het hoogste is een 8.", "Het gemiddelde is 7,5."],
        correct: 3,
        why: "het is 7,0, niet 7,5. De andere twee zinnen kloppen.",
      }),
    ),
    per(som("totaal"), som("gemiddelde")),
    waarNietWaar([
      ["AI kan tegenargumenten bedenken bij jouw idee.", true, "zo helpt het je nadenken."],
      ["Een mail van de assistent hoef ik alleen te lezen als er cijfers in staan.", false, "ook namen, toon en afspraken kunnen fout zijn."],
      ["Een samenvatting van een assistent kan iets weglaten dat jij belangrijk vindt.", true, "vergelijk met de bron."],
    ]),
  ],
  remember: {
    title: "Waar AI goed in is",
    points: [
      { icon: "pencil", text: "AI is sterk in **taal en meedenken**: schrijven, samenvatten, uitleggen en ideeën bedenken." },
      { icon: "alert", text: "**Let op** bij feiten, cijfers, rekenen, heel recent nieuws en dingen die alleen jij weet." },
      { icon: "check", text: "Jij blijft **verantwoordelijk**. Vraag jezelf: als dit fout is, wat gebeurt er dan? En kan ik het checken?" },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak in ChatGPT, Gemini, Copilot of Claude:",
    "Hier zijn 3 taken uit mijn week: [taken]. Zeg per taak waarmee je kunt helpen en wat ik zelf moet controleren.",
    "Hier zijn 3 taken uit mijn studieweek: [taken]. Zeg per taak waarmee je kunt helpen en wat ik zelf moet controleren.",
  ),
});
