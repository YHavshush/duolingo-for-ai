import { beter, card, jouwBeurt, level, per, says, stuurBij, waarNietWaar, watIsDitStuk, withTip } from "../builders";

const stukken = (context: string, rol: string, taak: string, vorm: string) =>
  watIsDitStuk({
    question: "Wat is dit stuk?",
    targets: ["Rol", "Taak", "Context", "Vorm"],
    items: [
      [context, "Context"],
      [rol, "Rol"],
      [taak, "Taak"],
      [vorm, "Vorm"],
    ],
    why: "Rol is wie de assistent speelt, Taak wat de assistent doet, Context jouw situatie, Vorm lengte en opmaak. Je hebt ze niet altijd alle vier nodig.",
  });

const stijf = (voor: string, schreef: string, a: string, b: string, c: string) =>
  stuurBij({
    question: `Dit is voor ${voor} en klinkt te stijf. Wat stuur je?`,
    context: `Copilot schreef: "${schreef}"`,
    options: [
      "Kun je het wat vriendelijker maken, maar net zo netjes houden?",
      "Maak er één korte zin van en laat de aanhef zoals die is.",
      "Kun je het los schrijven, alsof ik het tegen eigen mensen zeg?",
    ],
    correct: "c",
    results: [says("Copilot", `"${a}"`), says("Copilot", `"${b}"`), says("Copilot", `"${c}"`)],
    why: "C zegt wie leest én hoe het moet klinken. Alleen vriendelijker of korter blijft het stijf.",
  });

const rol = (wie: string) =>
  waarNietWaar([
    ["Zonder rol wordt een antwoord meestal slecht.", false, "Een duidelijke taak en context zijn vaak genoeg."],
    [`Met de rol '${wie}' kun je de assistent je werk laten testen.`, true, "Je krijgt kritischere vragen."],
    ["Vraag je om een formele toon, dan weet de assistent ook voor wie het is.", false, '"Formeel" zegt hoe het klinkt, niet wie leest of wat die al weet.'],
  ]);

const rolTip = (wie: string) => `Je kunt ook een **rol** geven: "Kijk mee als een ${wie}." Dat helpt, maar is niet altijd nodig.`;

export default level({
  id: "1.5",
  title: "Toon en lezer",
  learn: "te zeggen wie het leest, hoe het moet klinken en welke rol de assistent speelt.",
  cards: [
    card(0, "Zelfde boodschap, andere **lezer**. De assistent kan allebei, maar weet niet vanzelf wie jouw lezer is.", {
      example: per(
        {
          part: "lezer",
          talk: [
            { label: "Voor je collega", ask: "Vraag of onze afspraak later kan. **Voor Mark, mijn collega.**", answer: "Hoi Mark, schuiven we even?" },
            { label: "Voor een nieuwe klant", ask: "Vraag of onze afspraak later kan. **Voor een nieuwe klant, formeel.**", answer: "Goedemiddag, zou het mogelijk zijn de afspraak te verplaatsen?" },
          ],
        },
        {
          part: "lezer",
          talk: [
            { label: "Voor je groepsgenoot", ask: "Vraag of onze afspraak later kan. **Voor Daan, uit mijn groepje.**", answer: "Hoi Daan, schuiven we even?" },
            { label: "Voor je docent", ask: "Vraag of onze afspraak later kan. **Voor mijn docent, beleefd.**", answer: "Beste docent, zou het mogelijk zijn de afspraak te verplaatsen?" },
          ],
        },
      ),
    }),
  ],
  puzzles: [
    per(
      beter({
        question: "Welke prompt is de beste?",
        context: "Een vaste klant, met wie je goed omgaat, moet nog gegevens sturen. Je hebt ze vrijdag nodig.",
        options: [
          "Mail onze vaste klant formeel en zakelijk: wij verwachten de gegevens uiterlijk vrijdag.",
          "Mail onze vaste klant los en vriendelijk: lukt het om de gegevens uiterlijk vrijdag te sturen?",
          "Mail onze vaste klant los en vriendelijk: kun je de gegevens binnenkort sturen?",
        ],
        correct: "b",
        outputs: [
          '"Geachte [naam], wij verwachten de gegevens uiterlijk vrijdag van u te ontvangen."',
          '"Hoi [naam], lukt het om de gegevens uiterlijk vrijdag te sturen? Dan kunnen we door."',
          '"Hoi [naam], kun je de gegevens binnenkort sturen? Alvast bedankt!"',
        ],
        why: "formeel klinkt afstandelijk bij een klant met wie je goed omgaat. En bij 'binnenkort' weet de klant niet dat je de gegevens vrijdag nodig hebt.",
      }),
      beter({
        question: "Welke prompt is de beste?",
        context: "Je wilt je docent om 3 dagen uitstel vragen.",
        options: [
          "Schrijf mijn docent: ik vraag 3 dagen uitstel. Beleefd en kort.",
          "Schrijf mijn docent: ik vraag 3 dagen uitstel. Los, met emoji's.",
          "Schrijf mijn docent: ik vraag wat extra tijd. Beleefd en kort.",
        ],
        correct: "a",
        outputs: [
          '"Beste [naam], zou ik de opdracht 3 dagen later mogen inleveren? Ik hoor graag of dat kan. Groet, [naam]"',
          '"Hoi! 👋 Kan ik 3 dagen later inleveren? Thanks! 😊"',
          '"Beste [naam], zou ik wat meer tijd mogen krijgen voor de opdracht? Groet, [naam]"',
        ],
        why: "los met emoji's past meestal niet bij een docent. En bij 'wat extra tijd' weet je docent niet dat het om 3 dagen gaat.",
      }),
    ),
    withTip(
      "Een **rol** is wie de assistent speelt, bijvoorbeeld een reisgids.",
      per(
        stukken("We willen ons voorstel voor project Zuid donderdag versturen.", "Je bent een kritische klant.", "Lees het voorstel en stel je grootste vragen.", "In maximaal 3 punten."),
        stukken("We moeten onze inleiding vrijdag inleveren.", "Je bent een strenge docent.", "Lees de inleiding en stel je grootste vragen.", "In maximaal 3 punten."),
      ),
    ),
    per(
      stijf(
        "je eigen collega's",
        "Beste collega's, hierbij informeren wij u dat de koffiemachine tijdelijk buiten gebruik is.",
        "Beste collega's, graag informeren wij u dat de koffiemachine helaas even niet werkt.",
        "Beste collega's, de koffiemachine is defect.",
        "Hoi allemaal, de koffiemachine doet het even niet ☕",
      ),
      stijf(
        "je eigen groep",
        "Beste medestudenten, hierbij laat ik u weten dat ik iets later aanwezig zal zijn.",
        "Beste medestudenten, graag laat ik u weten dat ik helaas iets later ben.",
        "Beste medestudenten, ik ben later.",
        "Hey, ik ben iets later!",
      ),
    ),
    per(rol("kritische klant"), rol("strenge docent")),
  ],
  remember: {
    title: "Lezer en toon",
    part: "lezer",
    points: [
      { icon: "person", text: "Noem de **lezer**, zoals een klant, een collega of je docent." },
      { icon: "chat", text: "Noem de **toon**: kort, vriendelijk, los of formeel." },
      { icon: "star", text: per(rolTip("kritische klant"), rolTip("strenge docent")) },
    ],
  },
  yourTurn: jouwBeurt(
    "Plak dit in ChatGPT, Gemini, Copilot of Claude.",
    "Kijk naar deze tekst als een klant die weinig tijd heeft. Wat snap je niet en wat mis je? Geef daarna een vriendelijke, korte versie.\n[plak je tekst, zonder namen]",
    "Kijk naar deze tekst als een strenge maar eerlijke docent. Geef je 3 belangrijkste vragen. Herschrijf niets.\n[plak je tekst]",
  ),
});
