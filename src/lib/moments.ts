/** Streak, daily goal and one-off moments. Pure rules; the screens only draw them. */
import { levels } from "@/content/levels";
import type { Progress } from "./progress";
import { SKILLS, skillLabels, skillLevel, skillXp, type Skill } from "./skills";
import type { Goal } from "./sync";

/** Practice time of one local day, and whether "Dagdoel gehaald" was already shown that day. */
export type Today = {
  day: string;
  seconds: number;
  goalShown: boolean;
  /** The part of `seconds` that the account holds already (lib/practiceSync.ts). */
  stored?: number;
  /**
   * Being written to the account: it held `base`, and `amount` of this device goes on top.
   * `repeated` once it was sent a second time: then either of the two can be the one that landed.
   */
  sending?: { base: number; amount: number; repeated?: boolean };
};

/** A pause longer than this does not count as practice. */
const MAX_STEP_SECONDS = 60;

export function practiceOn(today: Today | null | undefined, day: string): Today {
  return today?.day === day ? today : { day, seconds: 0, goalShown: false };
}

export function addPractice(today: Today | null | undefined, day: string, ms: number): Today {
  const base = practiceOn(today, day);
  const seconds = Math.min(Math.max(ms, 0) / 1000, MAX_STEP_SECONDS);
  return { ...base, seconds: base.seconds + seconds };
}

export function goalProgress(today: Today | null | undefined, goal: Goal, day: string) {
  const { seconds } = practiceOn(today, day);
  const done = seconds >= goal * 60;
  const minutes = Math.min(Math.floor(seconds / 60), goal);
  // From the whole minutes, so the bar says the same as the text beside it.
  return { done, minutes, pct: Math.round((minutes / goal) * 100) };
}

function daysBetween(from: string, to: string): number {
  const at = (day: string) => {
    const [y, m, d] = day.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/**
 * What finishing a lesson does to the streak: the very first day, a fresh start after a
 * missed day, a day added, or nothing (already practised today).
 */
export type StreakChange = "first" | "restart" | "up" | "same";

export function streakChange(before: Progress, today: string): StreakChange {
  if (!before.lastDay) return "first";
  const gap = daysBetween(before.lastDay, today);
  return gap <= 0 ? "same" : gap === 1 ? "up" : "restart";
}

export const MILESTONES: Record<number, string> = {
  3: "3 dagen op rij! Je bent goed op weg.",
  7: "7 dagen op rij! Dit wordt een gewoonte.",
  30: "30 dagen op rij! Dit is nu echt een gewoonte.",
};

/** The robot's line about the streak, or null when this lesson did not change it. */
export function streakLine(change: StreakChange, streak: number): string | null {
  if (change === "same") return null;
  if (change === "first") return "Je eerste dag zit erop!";
  if (change === "restart") return "Fijn dat je er weer bent. Dag 1 staat!";
  return `Weer een dag erbij: ${streak} op rij!`;
}

const SKILL_TAILS: Record<Skill, string> = {
  vragen: "Je prompts worden scherper.",
  bijsturen: "Je stuurt een antwoord steeds beter bij.",
  checken: "Je ziet sneller wat niet klopt.",
  kiezen: "Je kiest steeds slimmer.",
};

const SECTION_DONE: Record<number, string> = {
  0: "Sectie 0 klaar! Je kent de basis. Nu: goed vragen.",
  1: "Sectie 1 klaar! Je kunt nu goed vragen, bijsturen en checken.",
};

export const sectionDoneText = (section: number) => SECTION_DONE[section] ?? `Sectie ${section} klaar!`;

export const ALL_DONE = "Je hebt alles gehaald. Nieuwe levels komen eraan. Speel intussen een bonusronde bij Sectie 0.";

export const allDone = (p: Progress) => levels.every((l) => p.completed[l.id] !== undefined);

export type MomentId = "streak" | "first-level" | "perfect" | "goal" | "skill" | "section" | "all-done";
export type Moment = { id: MomentId; text: string };

/**
 * The moments to show on the result screen. Each one follows from a change between
 * `before` and `after`, so it cannot show twice; the daily goal keeps a flag in `today`.
 */
export function resultMoments(run: {
  before: Progress;
  after: Progress;
  levelId: string;
  perfect: boolean;
  goal: Goal | null;
  today: Today | null;
  /** A signed-in player whose practice time is counted on this device only: the line says so. */
  thisDeviceOnly?: boolean;
  day: string;
}): Moment[] {
  const { before, after, levelId, perfect, goal, day } = run;
  const out: Moment[] = [];
  const firstEver = Object.keys(before.completed).length === 0;
  const change = streakChange(before, day);

  if (change === "first") {
    out.push({ id: "streak", text: `Je reeks begint. Kom morgen terug, dan staat hij op 2.` });
  } else if (change === "up" && MILESTONES[after.streak]) {
    out.push({ id: "streak", text: MILESTONES[after.streak] });
  }
  if (firstEver && levelId === levels[0].id) {
    out.push({ id: "first-level", text: "Je eerste level! Je weet nu wat een AI-assistent is." });
  }
  if (perfect) out.push({ id: "perfect", text: "Foutloos! Daarvoor kreeg je 20 XP extra." });

  const practice = practiceOn(run.today, day);
  if (goal && !practice.goalShown && practice.seconds >= goal * 60) {
    out.push({ id: "goal", text: `Dagdoel gehaald: ${goal} minuten${run.thisDeviceOnly ? " op dit apparaat" : ""}. Meer mag, hoeft niet.` });
  }

  const xpBefore = skillXp(before);
  const xpAfter = skillXp(after);
  for (const skill of SKILLS) {
    const level = skillLevel(xpAfter[skill]).level;
    if (level > skillLevel(xpBefore[skill]).level) {
      out.push({ id: "skill", text: `Vaardigheid “${skillLabels[skill]}” is nu niveau ${level}. ${SKILL_TAILS[skill]}` });
    }
  }

  const level = levels.find((l) => l.id === levelId);
  if (level?.kind === "check" && !before.completed[levelId]) out.push({ id: "section", text: sectionDoneText(level.section) });
  if (allDone(after) && !allDone(before)) out.push({ id: "all-done", text: ALL_DONE });
  return out;
}

/**
 * The moments to list on the result screen: what the screen already says elsewhere is left
 * out. A section finish says so itself.
 */
export function listedMoments(moments: Moment[], check: boolean): Moment[] {
  return moments.filter((m) => !check || m.id !== "section");
}

/** The streak card on the path. */
export type PathStreak = { kind: "safe" | "continue" | "comeback"; text: string };

export function pathStreak(p: Progress, day: string): PathStreak | null {
  if (!p.lastDay) return null;
  const gap = daysBetween(p.lastDay, day);
  if (gap <= 0) return { kind: "safe", text: "Je reeks is veilig voor vandaag." };
  if (gap === 1) return { kind: "continue", text: `Oefen vandaag en je reeks staat op ${p.streak + 1}.` };
  return { kind: "comeback", text: "Fijn dat je er weer bent. Je reeks begint opnieuw, je XP en levels staan er nog." };
}

