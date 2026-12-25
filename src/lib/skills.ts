/** The light skill-XP layer: derived from the finished levels, nothing extra is stored. */
import type { Progress } from "./progress";

export const SKILLS = ["vragen", "bijsturen", "checken", "kiezen"] as const;
export type Skill = (typeof SKILLS)[number];

export const skillLabels: Record<Skill, string> = {
  vragen: "Slim vragen stellen",
  bijsturen: "Van goed naar beter",
  checken: "Klopt dit wel?",
  kiezen: "De juiste AI kiezen",
};

/** Which skill each level trains. Levels without an obvious one count to the nearest. */
export const LEVEL_SKILL: Record<string, Skill> = {
  "0.1": "kiezen",
  "0.2": "kiezen",
  "0.3": "kiezen",
  "0.4": "vragen",
  "0.5": "checken",
  "0.6": "checken",
  "0.7": "kiezen",
  "0.8": "kiezen",
  "0.9": "kiezen",
  "0.10": "kiezen",
  "0.check": "kiezen",
  "1.1": "vragen",
  "1.2": "vragen",
  "1.3": "vragen",
  "1.4": "vragen",
  "1.5": "vragen",
  "1.6": "vragen",
  "1.7": "bijsturen",
  "1.8": "checken",
  "1.9": "checken",
  "1.10": "checken",
  "1.check": "vragen",
};

/** What you can do after each level, for the skill cards. Every new level needs its own line. */
export const LEVEL_CAN: Record<string, string> = {
  "0.1": "Je weet wat een AI-assistent is.",
  "0.2": "Je weet welke assistent jij kunt gebruiken.",
  "0.3": "Je vindt de weg op het scherm van een assistent.",
  "0.4": "Je stelt een vraag en vraagt daarna door.",
  "0.5": "Je weet dat een vlot antwoord toch fout kan zijn.",
  "0.6": "Je weet wat je zelf controleert.",
  "0.7": "Je kiest tussen een snel antwoord en langer nadenken.",
  "0.8": "Je weet wat AI onthoudt en wanneer je opnieuw begint.",
  "0.9": "Je geeft ook bestanden, foto's en spraak mee.",
  "0.10": "Je weet wat je nagaat voor je iets deelt.",
  "0.check": "Je past de basis toe in nieuwe situaties.",
  "1.1": "Je praat in hele zinnen, als tegen een nieuwe collega.",
  "1.2": "Je zegt precies wat AI moet maken.",
  "1.3": "Je geeft de achtergrond mee die AI nodig heeft.",
  "1.4": "Je zegt hoe lang het wordt en hoe het eruitziet.",
  "1.5": "Je zegt wie het leest en hoe het moet klinken.",
  "1.6": "Je laat met een voorbeeld zien wat je bedoelt.",
  "1.7": "Je praat door tot het antwoord goed is.",
  "1.8": "Je herkent vijf veelgemaakte fouten.",
  "1.9": "Je legt een antwoord naast de bron.",
  "1.10": "Je maakt een echt overzicht en checkt het.",
  "1.check": "Je schrijft zelf een complete prompt.",
};

/** The line of the furthest finished level of a skill, or where the skill starts. */
export function skillLine(progress: Progress, skill: Skill): string {
  const ids = Object.keys(LEVEL_SKILL).filter((id) => LEVEL_SKILL[id] === skill);
  const last = ids.findLast((id) => progress.completed[id]);
  return last ? LEVEL_CAN[last] : `Hier begin je mee in level ${ids[0]}.`;
}

/** XP at which a level starts: 0, 50, 150, 300, 500, 750 … Each step takes 50 XP more, without end. */
const startOf = (level: number) => 25 * level * (level - 1);

export type SkillLevel = {
  xp: number;
  level: number;
  /** XP at which this level started. */
  from: number;
  /** XP at which the next level starts. */
  next: number;
  /** How far into the current level, 0..100. */
  pct: number;
};

export function skillLevel(xp: number): SkillLevel {
  let level = 1;
  while (xp >= startOf(level + 1)) level++;
  const from = startOf(level);
  const next = startOf(level + 1);
  return { xp, level, from, next, pct: Math.round(((xp - from) / (next - from)) * 100) };
}

/** Each finished level adds its best XP to its skill. */
export function skillXp(progress: Progress): Record<Skill, number> {
  const total: Record<Skill, number> = { vragen: 0, bijsturen: 0, checken: 0, kiezen: 0 };
  for (const [id, result] of Object.entries(progress.completed)) {
    const skill = LEVEL_SKILL[id];
    if (skill) total[skill] += result.xp;
  }
  return total;
}
