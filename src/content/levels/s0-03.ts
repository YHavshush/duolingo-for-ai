import { card, jouwBeurt, level, per, waarNietWaar, waarTikJe } from "../builders";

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
    why: "zo geef je bestanden en foto's mee.",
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
    why: "daar staan je eerdere gesprekken.",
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
        callouts: ["Hier typ je", "Hier voeg je iets toe", "Hier kies je model of stand", "Hier vind je oude gesprekken"],
        caption: "Soms in het Engels: New chat.",
      },
    }),
    card(0, "**Overal bijna hetzelfde.** Plek en naam verschillen per app. Toevoegen heet soms **+** en is soms een paperclip. Bij Gemini zijn ook de knoppen Nederlands. In sommige apps zijn ze Engels. Met een gratis account zie je soms geen modelkeuze: de app kiest dan zelf. (Wat een model is, leer je in 0.7.) Typen in het Nederlands kan altijd. Op je telefoon zit de lijst met eerdere gesprekken vaak achter de menuknop (☰)."),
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
      why: "een nieuw gesprek begint schoon.",
    }),
    per(foto("Je wilt een foto van een flip-over toevoegen."), foto("Je wilt een foto van het whiteboard toevoegen.")),
    per(
      gisteren("Project Noord"),
      gisteren("Statistiek"),
    ),
    waarTikJe({
      question: "Waar tik je?",
      context: "Je wilt zien welk model aanstaat.",
      hotspots: [
        ["model-picker", "De modelkiezer bij het tekstvak"],
        ["attach", "+"],
        ["history", "Eerdere gesprekken"],
        ["send", "Verzendpijl"],
      ],
      why: "daar staat de naam van het model. Soms staat hij ergens anders, of zie je hem niet.",
    }),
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
  yourTurn: jouwBeurt(
    "Zoek in ChatGPT, Gemini, Copilot of Claude: het tekstvak, toevoegen, het model (als je dat ziet) en je oude gesprekken. Start een nieuw gesprek en plak:",
    "Ik ben nieuw hier. Begroet me in één zin en vraag wat voor werk ik doe.",
    "Ik ben nieuw hier. Begroet me in één zin en vraag wat ik studeer.",
  ),
  verify: [
    "Checked 23-12-2026, sources in docs/fact-check.md: free ChatGPT and free Gemini choose the model themselves; Gemini and ChatGPT have a Dutch interface, Claude does not.",
    "Kaart 2: plek en naam van knoppen per app, taal van de interface, menuknop op telefoon.",
    "Verify labels, icons and positions per tool and on mobile before release, including the interface language of each tool. If the learner chose a tool in 0.2, show one extra line with that tool's difference.",
    "Puzzel 5: de lijst met eerdere gesprekken zit op een klein scherm vaak in het menu.",
  ],
});
