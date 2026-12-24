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

/** XP at which level 1, 2, 3 … of a skill starts. */
export const THRESHOLDS = [0, 50, 150, 300, 500];

export type SkillLevel = {
  xp: number;
  level: number;
  /** XP at which this level started. */
  from: number;
  /** XP at which the next level starts; null at the highest. */
  next: number | null;
  /** How far into the current level, 0..100. */
  pct: number;
};

export function skillLevel(xp: number): SkillLevel {
  const level = THRESHOLDS.filter((t) => xp >= t).length;
  const from = THRESHOLDS[level - 1];
  const next = THRESHOLDS[level] ?? null;
  const pct = next === null ? 100 : Math.round(((xp - from) / (next - from)) * 100);
  return { xp, level, from, next, pct };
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
