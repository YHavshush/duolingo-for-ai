import { levels } from "@/content/levels";
import { localDay, nextStreak } from "./game";

export type LevelResult = {
  /** Best XP earned in one run of this level. */
  xp: number;
  /** Best share of puzzles right on the first try, 0..100. */
  bestAccuracy: number;
  /** ISO timestamp of the first time the level was finished. */
  completedAt: string;
};

export type Progress = {
  xp: number;
  streak: number;
  /** Local calendar date "YYYY-MM-DD" of the last finished lesson. */
  lastDay: string | null;
  /** Keyed by level id ("0.1", "1.check"). */
  completed: Record<string, LevelResult>;
};

export const emptyProgress: Progress = { xp: 0, streak: 0, lastDay: null, completed: {} };

/** The level a visitor without an account may play. */
export const GUEST_LEVEL_ID = "0.1";

export function applyLessonResult(
  p: Progress,
  levelId: string,
  result: { xp: number; accuracy: number; finishedAt: string },
  today: string,
): Progress {
  const before = p.completed[levelId];
  return {
    xp: p.xp + result.xp,
    streak: nextStreak(p.streak, p.lastDay, today),
    lastDay: today,
    completed: {
      ...p.completed,
      [levelId]: {
        xp: Math.max(before?.xp ?? 0, result.xp),
        bestAccuracy: Math.max(before?.bestAccuracy ?? 0, result.accuracy),
        completedAt: before?.completedAt ?? result.finishedAt,
      },
    },
  };
}

/** A finished review counts as a day of practice, but finishes no level. */
export function applyReviewResult(p: Progress, xp: number, today: string): Progress {
  return { ...p, xp: p.xp + xp, streak: nextStreak(p.streak, p.lastDay, today), lastDay: today };
}

/** Streak shown to the user: 0 once a full day has been missed. */
export function visibleStreak(p: Progress, today: string): number {
  if (!p.lastDay) return 0;
  const alive = p.lastDay === today || nextStreak(1, p.lastDay, today) === 2;
  return alive ? p.streak : 0;
}

/** A level is open when it is the first one, finished already, or follows a finished one. */
export function isUnlocked(p: Progress, levelId: string): boolean {
  const i = levels.findIndex((l) => l.id === levelId);
  if (i < 0) return false;
  return i === 0 || p.completed[levelId] !== undefined || p.completed[levels[i - 1].id] !== undefined;
}

/** Unlocked and allowed: a visitor without an account only gets the guest level. */
export function canPlay(p: Progress, levelId: string, guest: boolean): boolean {
  return (!guest || levelId === GUEST_LEVEL_ID) && isUnlocked(p, levelId);
}

/** First open level that is not finished yet; null when everything is done. */
export function currentLevelId(p: Progress): string | null {
  return levels.find((l) => p.completed[l.id] === undefined)?.id ?? null;
}

/**
 * Combines the progress saved in the account (`saved`) with what is on this device
 * (`local`, possibly played as a guest). Nothing is lost, and merging the same
 * device progress a second time changes nothing.
 */
export function mergeProgress(saved: Progress, local: Progress): Progress {
  const completed = { ...saved.completed };
  let newXp = 0;
  for (const [id, mine] of Object.entries(local.completed)) {
    const theirs = completed[id];
    if (!theirs) newXp += mine.xp;
    completed[id] = theirs
      ? {
          xp: Math.max(theirs.xp, mine.xp),
          bestAccuracy: Math.max(theirs.bestAccuracy, mine.bestAccuracy),
          completedAt: theirs.completedAt < mine.completedAt ? theirs.completedAt : mine.completedAt,
        }
      : mine;
  }

  const a = saved.lastDay ?? "";
  const b = local.lastDay ?? "";
  const lastDay = (a >= b ? saved.lastDay : local.lastDay) ?? null;
  const streak = a === b ? Math.max(saved.streak, local.streak) : a > b ? saved.streak : local.streak;

  return { xp: Math.max(local.xp, saved.xp + newXp), streak, lastDay, completed };
}

/**
 * The days with a finished lesson that we know of, as "YYYY-MM-DD": the days of the
 * running streak plus the first day each level was finished.
 */
export function activeDays(p: Progress): Set<string> {
  const days = new Set(Object.values(p.completed).map((r) => localDay(new Date(r.completedAt))));
  if (p.lastDay) {
    const [y, m, d] = p.lastDay.split("-").map(Number);
    for (let i = 0; i < p.streak; i++) days.add(localDay(new Date(y, m - 1, d - i)));
  }
  return days;
}

/** The last seven days, oldest first, ending today. */
export function lastSevenDays(p: Progress, today: string): { day: string; done: boolean }[] {
  const done = activeDays(p);
  const [y, m, d] = today.split("-").map(Number);
  return Array.from({ length: 7 }, (_, i) => {
    const day = localDay(new Date(y, m - 1, d - 6 + i));
    return { day, done: done.has(day) };
  });
}

/** Levels finished and the average best score over them (null when none). */
export function levelStats(p: Progress): { done: number; accuracy: number | null } {
  const finished = levels.flatMap((l) => p.completed[l.id] ?? []);
  const sum = finished.reduce((total, r) => total + r.bestAccuracy, 0);
  return { done: finished.length, accuracy: finished.length ? Math.round(sum / finished.length) : null };
}
