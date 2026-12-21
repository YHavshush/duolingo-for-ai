import type { Level } from "../types";
import { level01 } from "./level-01";

/** Path outline. Levels without steps show as "binnenkort" until their content is written. */
const outline: Pick<Level, "id" | "title" | "goal">[] = [
  { id: 2, title: "Je nieuwe stagiair", goal: "AI heeft instructies nodig, net als een stagiair." },
  { id: 3, title: "Context is alles", goal: "Geef de achtergrond die AI niet kan raden." },
  { id: 4, title: "Kies de vorm", goal: "Vraag om de juiste vorm: bullets, tabel of korte mail." },
  { id: 5, title: "Lange chats samenvatten", goal: "Haal besluiten en open punten uit een lange thread." },
  { id: 6, title: "Bijsturen", goal: "Het eerste antwoord is een concept. Stuur bij." },
  { id: 7, title: "Een begin maken", goal: "Begin een rapport of lastige mail niet met een leeg vel." },
  { id: 8, title: "Van notulen naar actieplan", goal: "Maak van notulen wie, wat en wanneer." },
  { id: 9, title: "Check en privacy", goal: "Herken verzonnen feiten en weet wat je niet deelt." },
  { id: 10, title: "Je eigen assistent", goal: "Wat zijn Projects en connectors?" },
];

export const levels: Level[] = [level01, ...outline.map((l) => ({ ...l, steps: [] }))];

export function getLevel(id: number): Level | undefined {
  return levels.find((l) => l.id === id);
}
