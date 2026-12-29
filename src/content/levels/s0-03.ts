import { card, jouwBeurt, level, per, waarNietWaar, waarTikJe, withTip } from "../builders";

const foto = (context: string) =>
  waarTikJe({
    question: "Waar tik je?",
    context,
    hotspots: [
      ["attach", 'De "+" (paperclip)'],
      ["send", "Verzendpijl"],
      ["model-picker", "Modelkiezer"],
      ["new-chat", "Nieuwe chat"],
    ],
    why: "met de + of paperclip geef je bestanden en foto's mee.",
  });

const gisteren = (historyTitle: string) =>
  waarTikJe({
    question: "Waar tik je?",
    context: `Je zoekt het gesprek van gisteren over ${historyTitle}.`,
    historyTitle,
    hotspots: [
      ["history-item", 'De titel onder "Eerdere gesprekken"'],
      ["new-chat", "Nieuwe chat"],
      ["attach", "+"],
      ["model-picker", "Modelkiezer"],
    ],
    why: 'onder "Eerdere gesprekken" open je het weer. "Nieuwe chat" begint juist leeg.',
  });

export default level({
  id: "0.3",
  title: "Je eerste scherm",
  learn: "waar je typt, iets toevoegt, een model of stand kiest en oude gesprekken vindt.",
  cards: [
    card(0, "", {
      screen: {
        sidebar: ["Nieuwe chat", "Eerdere gesprekken"],
        modelPicker: "Snel",
        callouts: ["Hier begin je opnieuw", "Hier vind je oude gesprekken", "Hier kies je model of stand", "Hier voeg je iets toe", "Hier typ je"],
        caption: 'De knop "Nieuwe chat" heet soms "New chat".',
      },
    }),
  ],
  puzzles: [
    waarTikJe({
      question: "Waar tik je?",
      context: "Je wilt met een leeg gesprek beginnen.",
      hotspots: [
        ["new-chat", "Nieuwe chat"],
        ["history-item", 'Een titel onder "Eerdere gesprekken"'],
        ["attach", "+"],
        ["model-picker", "Modelkiezer"],
      ],
      why: "een nieuw gesprek begint schoon. Soms heet de knop New chat. Bij ChatGPT en Gemini kunnen de knoppen Nederlands zijn.",
    }),
    per(foto("Je wilt een foto van een flip-over toevoegen."), foto("Je wilt een foto van het whiteboard toevoegen.")),
    per(
      gisteren("Project Noord"),
      gisteren("Statistiek"),
    ),
    withTip(
      "Een **model** is de motor van de assistent. Daar gaat level 0.7 over.",
      waarTikJe({
        question: "Waar tik je?",
        context: "Je wilt zien welk model aanstaat.",
        hotspots: [
          ["model-picker", "De modelkiezer bij het tekstvak"],
          ["attach", "+"],
          ["history", "Eerdere gesprekken"],
          ["send", "Verzendpijl"],
        ],
        why: "bij de modelkiezer zie je welk model of welke stand aanstaat. Soms staat de knop ergens anders, of zie je hem niet.",
      }),
    ),
    waarTikJe({
      question: "Waar tik je?",
      context: "Je zit op je telefoon en zoekt je oude gesprekken.",
      screen: "phone",
      hotspots: [
        ["menu", "De menuknop (☰)"],
        ["attach", "+"],
        ["model-picker", "Modelkiezer"],
        ["send", "Verzendpijl"],
      ],
      why: "op een klein scherm zit de lijst vaak in het menu.",
    }),
    waarNietWaar([
      ["Elke assistent gebruikt voor toevoegen hetzelfde teken.", false, "soms is het een +, soms een paperclip."],
      ["Een gesprek van vorige week kun je vaak weer openen.", true, "het staat bij je eerdere gesprekken, als je die bewaart."],
    ]),
  ],
  remember: {
    title: "Je scherm",
    points: [
      { icon: "grid", text: "**Plek en naam** van de knoppen verschillen per app, en soms zijn ze Engels. Typen in het Nederlands kan altijd." },
      { icon: "plus", text: "Toevoegen is een **+** of een paperclip. Op je telefoon zitten je oude gesprekken vaak achter de menuknop (**☰**)." },
      { icon: "motor", text: "Zie je geen **modelkeuze**? Met een gratis account kiest de app soms zelf." },
    ],
  },
  yourTurn: jouwBeurt(
    "Zoek in ChatGPT, Gemini, Copilot of Claude: het tekstvak, toevoegen, het model (als je dat ziet) en je oude gesprekken. Start een nieuw gesprek en plak:",
    "Ik ben nieuw hier. Begroet me in één zin en vraag wat voor werk ik doe.",
    "Ik ben nieuw hier. Begroet me in één zin en vraag wat ik studeer.",
  ),
  verify: [
    "Checked 23-12-2026, sources in docs/fact-check.md: free ChatGPT and free Gemini choose the model themselves; Gemini and ChatGPT have a Dutch interface, Claude does not.",
    "Onthouden: plek en naam van knoppen per app, taal van de interface, menuknop op telefoon.",
    "Verify labels, icons and positions per tool and on mobile before release, including the interface language of each tool. If the learner chose a tool in 0.2, show one extra line with that tool's difference.",
    "Puzzel 5: de lijst met eerdere gesprekken zit op een klein scherm vaak in het menu.",
  ],
});
