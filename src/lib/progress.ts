import { nextStreak } from "./game";

export type Progress = {
  xp: number;
  streak: number;
  lastDay: string | null;
  /** Best XP per finished level id. */
  completed: Record<number, number>;
};

export const emptyProgress: Progress = { xp: 0, streak: 0, lastDay: null, completed: {} };

export function applyLessonResult(p: Progress, levelId: number, xp: number, today: string): Progress {
  return {
    xp: p.xp + xp,
    streak: nextStreak(p.streak, p.lastDay, today),
    lastDay: today,
    completed: { ...p.completed, [levelId]: Math.max(p.completed[levelId] ?? 0, xp) },
  };
}

/** Streak shown to the user: 0 once a full day has been missed. */
export function visibleStreak(p: Progress, today: string): number {
  if (!p.lastDay) return 0;
  const alive = p.lastDay === today || nextStreak(1, p.lastDay, today) === 2;
  return alive ? p.streak : 0;
}

/** A level is open when it is level 1 or the previous one is finished. */
export function isUnlocked(p: Progress, levelId: number): boolean {
  return levelId === 1 || p.completed[levelId - 1] !== undefined;
}

export function mergeProgress(a: Progress, b: Progress): Progress {
  const completed = { ...a.completed };
  for (const [k, v] of Object.entries(b.completed)) {
    const id = Number(k);
    completed[id] = Math.max(completed[id] ?? 0, v);
  }
  const newer = (a.lastDay ?? "") >= (b.lastDay ?? "") ? a : b;
  return { xp: Math.max(a.xp, b.xp), streak: newer.streak, lastDay: newer.lastDay, completed };
}
