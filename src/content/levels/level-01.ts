import type { Level } from "../types";

export const level01: Level = {
  id: 1,
  title: "Jouw maandagoverzicht",
  goal: "Maak van een week teamberichten één helder maandagoverzicht.",
  steps: [
    {
      kind: "info",
      title: "Maandag, 8:30",
      body:
        "In de teamchat staan 47 nieuwe berichten. Sanne is ziek, Mark is op vakantie en niemand weet hoe het met project Noord staat.\n\nEen AI-assistent kan dit in 10 seconden voor je ordenen. Maar alleen als je goed vraagt. Dat leer je nu.",
    },
    {
      kind: "pick-better",
      question: "Welke vraag levert het beste maandagoverzicht op?",
      options: [
        { id: "a", text: "Wat staat er in de chat?" },
        {
          id: "b",
          text: "Maak van deze berichten een maandagoverzicht: wie is er afwezig, wat is de status per project, en wat moet ik vandaag oppakken?",
        },
      ],
      correctId: "b",
      outputs: {
        a: "In de chat bespreken collega's verschillende onderwerpen. Sanne laat weten dat ze zich niet lekker voelt. Er wordt gesproken over project Noord en de tekening. Ook is er een vraag over de lunch van vrijdag, en Mark deelt een foto van het strand...",
        b: "Afwezig: Sanne (ziek), Mark (vakantie t/m vrijdag)\nProjecten: Noord loopt vertraging op, wacht op de tekening. Zuid ligt op schema.\nVandaag: tekening Noord navragen, Sanne's klantafspraak verzetten, offerte Zuid versturen.",
      },
      why: "B zegt precies wat je wilt zien. A geeft je een lange navertelling.",
    },
    {
      kind: "order",
      question: "Zet de prompt in de beste volgorde.",
      blocks: [
        { id: "role", text: "Je bent mijn assistent." },
        { id: "context", text: "Hier zijn de teamberichten van vorige week." },
        { id: "task", text: "Maak een maandagoverzicht." },
        { id: "format", text: "Gebruik drie kopjes: Afwezig, Projecten, Vandaag doen." },
      ],
      why: "Eerst wie de AI is, dan wat er ligt, dan wat je wilt, en als laatste in welke vorm.",
    },
    {
      kind: "fill",
      question: "Maak de prompt af.",
      template: "Zet bij elk project de status als ___ en noem wie ___.",
      chips: [
        { id: "traffic", text: "groen, oranje of rood" },
        { id: "story", text: "een lang verhaal" },
        { id: "owner", text: "de eigenaar is" },
        { id: "opinion", text: "er iets van vindt" },
      ],
      answerIds: ["traffic", "owner"],
      why: "Een kleur en een eigenaar lees je in één oogopslag. Een verhaal niet.",
    },
    {
      kind: "spot-flaw",
      question: "Wat mist er in deze prompt?",
      prompt: "Maak een overzicht van de berichten.",
      options: [
        { id: "who", text: "Voor wie het is" },
        { id: "headings", text: "Welke kopjes je wilt" },
        { id: "font", text: "Het lettertype" },
      ],
      correctId: "headings",
      why: "Zonder kopjes bepaalt de AI zelf wat belangrijk is.",
    },
  ],
  outro:
    "Dit kun je morgen echt gebruiken: plak je eigen teamberichten in Claude, Copilot of ChatGPT met deze prompt. Let op: geen klantgegevens. Daarover meer in level 9.",
};
