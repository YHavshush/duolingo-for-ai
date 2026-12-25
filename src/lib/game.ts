import type { BuildGap, Card, Level, Persona, Puzzle, PuzzleSlot, Tool } from "@/content/types";

export const XP_PER_CORRECT = 10;
export const PERFECT_BONUS = 20;

export function puzzleFor(slot: PuzzleSlot, persona: Persona): Puzzle {
  return slot[persona];
}

const TOOLS: Tool[] = ["ChatGPT", "Gemini", "Copilot", "Claude"];

/**
 * The one assistant that answers in a puzzle, so a brand never looks like the difference
 * between two answers: the one the question names, else a fixed tool in the content, else one
 * that follows from the question (the same again when the puzzle comes back).
 */
export function toolFor(puzzle: Puzzle): Tool {
  const asked = `${puzzle.question} ${puzzle.context ?? ""}`;
  const outputs =
    puzzle.type === "welke-is-beter" ? puzzle.outputs : puzzle.type === "stuur-bij" ? puzzle.results : undefined;
  const sum = [...asked].reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    TOOLS.find((t) => asked.includes(t)) ??
    Object.values(outputs ?? {}).find((o) => o.tool)?.tool ??
    TOOLS[sum % TOOLS.length]
  );
}

/** What went into one "bouw" gap: an option, or the player's own words. */
export type GapPick = { optionId: string } | { text: string };

const VAGUE = /\b(iets|of zo|ofzo|zoiets|maakt niet uit|wat dan ook|wat je wilt|doe maar wat)\b/i;

/** A simple check on own words: at least two of them, and none of the usual vague phrases. */
export function isVague(text: string): boolean {
  return text.trim().split(/\s+/).filter(Boolean).length < 2 || VAGUE.test(text);
}

export function isStrongPick(gap: BuildGap, pick: GapPick | null | undefined): boolean {
  if (!pick) return false;
  if ("text" in pick) return !isVague(pick.text);
  return gap.options.some((o) => o.id === pick.optionId && !o.weak);
}

/** The words a pick puts in the gap. */
export function pickText(gap: BuildGap, pick: GapPick): string {
  // The sentence around the gap brings its own full stop.
  return "text" in pick ? pick.text.trim().replace(/\.+$/, "") : (gap.options.find((o) => o.id === pick.optionId)?.text ?? "");
}

/** What the player filled in. The type follows the puzzle type. */
export type Answer =
  | { type: "welke-is-beter" | "wat-check-je-eerst" | "stuur-bij" | "klopt-dit" | "waar-tik-je"; choiceId: string }
  | { type: "wat-mist-er"; choiceIds: string[] }
  | { type: "vul-aan"; chipIds: string[] }
  | { type: "bouw"; picks: (GapPick | null)[] }
  | { type: "waar-of-niet-waar"; values: Record<string, boolean> }
  | { type: "wat-is-dit-stuk" | "koppel" | "sorteer" | "welke-functie"; mapping: Record<string, string> };

/** The sentence that had to be tapped, in the words of its question: "Goed is 2" reads as "2 is true". */
export function nameSentence(question: string, number: string): string {
  const wrong = /met de bron/.test(question)
    ? "klopt niet met de bron"
    : /uit de bron/.test(question)
      ? "komt niet uit de bron"
      : /in de bron/.test(question)
        ? "staat niet in de bron"
        : "is fout";
  return `Zin ${number} ${wrong}.`;
}

export function checkAnswer(puzzle: Puzzle, answer: Answer): boolean {
  if (answer.type !== puzzle.type) return false;
  switch (puzzle.type) {
    case "welke-is-beter":
    case "wat-check-je-eerst":
    case "stuur-bij":
    case "klopt-dit":
    case "waar-tik-je":
      return "choiceId" in answer && answer.choiceId === puzzle.correctId;
    case "wat-mist-er": {
      if (!("choiceIds" in answer)) return false;
      const chosen = new Set(answer.choiceIds);
      return chosen.size === puzzle.correctIds.length && puzzle.correctIds.every((id) => chosen.has(id));
    }
    case "vul-aan":
      return (
        "chipIds" in answer &&
        answer.chipIds.length === puzzle.answerIds.length &&
        puzzle.answerIds.every((id, i) => answer.chipIds[i] === id)
      );
    case "bouw":
      return "picks" in answer && puzzle.gaps.every((g, i) => isStrongPick(g, answer.picks[i]));
    case "waar-of-niet-waar":
      return "values" in answer && puzzle.statements.every((s) => answer.values[s.id] === s.isTrue);
    case "wat-is-dit-stuk":
    case "koppel":
    case "sorteer":
    case "welke-functie":
      return "mapping" in answer && puzzle.items.every((i) => answer.mapping[i.id] === i.targetId);
  }
}

/**
 * Right or wrong per item, for puzzles that ask for more than one thing.
 * Items are statements, mapping items, options (wat-mist-er) or blank numbers from 0 (vul-aan, bouw).
 * Empty for single-choice puzzles.
 */
export function gradeItems(puzzle: Puzzle, answer: Answer): Record<string, boolean> {
  const grades = <T>(items: T[], grade: (item: T, i: number) => [string, boolean]) =>
    Object.fromEntries(items.map(grade));
  switch (puzzle.type) {
    case "wat-mist-er": {
      const chosen = new Set("choiceIds" in answer ? answer.choiceIds : []);
      // An option is right when it was tapped exactly if it belongs.
      return grades(puzzle.options, (o) => [o.id, chosen.has(o.id) === puzzle.correctIds.includes(o.id)]);
    }
    case "vul-aan": {
      const chipIds = "chipIds" in answer ? answer.chipIds : [];
      return grades(puzzle.answerIds, (id, i) => [String(i), chipIds[i] === id]);
    }
    case "bouw": {
      const picks = "picks" in answer ? answer.picks : [];
      return grades(puzzle.gaps, (g, i) => [String(i), isStrongPick(g, picks[i])]);
    }
    case "waar-of-niet-waar": {
      const values = "values" in answer ? answer.values : {};
      return grades(puzzle.statements, (s) => [s.id, values[s.id] === s.isTrue]);
    }
    case "wat-is-dit-stuk":
    case "koppel":
    case "sorteer":
    case "welke-functie": {
      const mapping = "mapping" in answer ? answer.mapping : {};
      return grades(puzzle.items, (i) => [i.id, mapping[i.id] === i.targetId]);
    }
    default:
      return {};
  }
}

/** True when the player has given a full answer and may press "Controleer". */
export function isComplete(puzzle: Puzzle, answer: Answer | null): boolean {
  if (!answer || answer.type !== puzzle.type) return false;
  switch (puzzle.type) {
    case "wat-mist-er":
      return "choiceIds" in answer && answer.choiceIds.length > 0;
    case "vul-aan":
      return "chipIds" in answer && answer.chipIds.length === puzzle.answerIds.length;
    case "bouw":
      return (
        "picks" in answer &&
        puzzle.gaps.every((g, i) => {
          const pick = answer.picks[i];
          return !!pick && pickText(g, pick) !== "";
        })
      );
    case "waar-of-niet-waar":
      return "values" in answer && puzzle.statements.every((s) => answer.values[s.id] !== undefined);
    case "wat-is-dit-stuk":
    case "koppel":
    case "sorteer":
    case "welke-functie":
      return "mapping" in answer && puzzle.items.every((i) => answer.mapping[i.id] !== undefined);
    default:
      return "choiceId" in answer;
  }
}

/** A run through one level. Wrong answers come back at the end, never right away. */
export type LessonRun = {
  /** Puzzle slot ids still to answer; the first one is current. */
  queue: string[];
  /** Puzzles answered right, the one seen longest ago first. */
  done: string[];
  /** How many different puzzles are right. A repeat does not count again. */
  correct: number;
  mistakes: number;
};

export function startRun(level: Level): LessonRun {
  return { queue: level.puzzles.map((p) => p.id), done: [], correct: 0, mistakes: 0 };
}

export function recordAnswer(run: LessonRun, ok: boolean): LessonRun {
  const [current, ...rest] = run.queue;
  if (current === undefined) return run;
  const others = run.done.filter((id) => id !== current);
  if (ok) return { queue: rest, done: [...others, current], correct: others.length + 1, mistakes: run.mistakes };
  // Nothing left to ask in between: first repeat the puzzle seen longest ago.
  const [repeat] = others;
  const between = rest.length === 0 && repeat !== undefined ? [repeat] : rest;
  return { queue: [...between, current], done: run.done, correct: run.correct, mistakes: run.mistakes + 1 };
}

export function isFinished(run: LessonRun): boolean {
  return run.queue.length === 0;
}

export function lessonXp(correct: number, mistakes: number): number {
  return correct * XP_PER_CORRECT + (mistakes === 0 ? PERFECT_BONUS : 0);
}

/**
 * How full the bar of a level is, 0..1. A question answered right is one step. An explanation, or
 * an answer that doesn't count, adds a nudge that gets smaller and never reaches the next step,
 * so the bar always moves, never goes back and is only full at the end.
 */
export function barShare(right: number, nudges: number, total: number): number {
  if (right >= total) return 1;
  return (right + 1 - 0.75 ** nudges) / total;
}

/** The questions the bar counts, a checked answer included. All of them only when nothing is left. */
export function barDone(run: LessonRun, ok: boolean | null, total: number): number {
  const after = ok === null ? run : recordAnswer(run, ok);
  return isFinished(after) ? total : Math.min(after.correct, total - 1);
}

/** The nudges after checking an answer: from zero again only when the bar takes a whole step, or it would go back. */
export function barNudges(run: LessonRun, ok: boolean, nudges: number, total: number): number {
  return barDone(run, ok, total) > barDone(run, null, total) ? 0 : nudges + 1;
}

/** A level left halfway, kept so that a reload continues at the same question. */
export type SavedRun = {
  persona: Persona;
  /** The account the answers belong to; null for a guest. */
  owner: string | null;
  run: LessonRun;
  seenCards: number;
  page: number;
  tried: string[];
  missed: string[];
  turn: number;
  nudges: number;
  /** The current question was missed before. */
  again: boolean;
  materialRead: string[];
  /** Set when the answer was checked and "Verder" not yet tapped. */
  checked: { answer: Answer; ok: boolean } | null;
};

/**
 * The saved run, or null when it can't be trusted: another learner or persona, or questions that
 * left or joined the level since. A checked answer that no longer grades the same is asked again.
 */
export function restoreRun(level: Level, persona: Persona, owner: string | null, raw: unknown): SavedRun | null {
  try {
    const saved = raw as SavedRun;
    if (saved.persona !== persona || saved.owner !== owner) return null;
    const { queue, done } = saved.run;
    const ids = level.puzzles.map((p) => p.id);
    const kept = new Set([...queue, ...done]);
    if (!queue.length || kept.size !== ids.length || !ids.every((id) => kept.has(id))) return null;
    if (![saved.tried, saved.missed, saved.materialRead].every(Array.isArray)) return null;
    const puzzle = puzzleFor(level.puzzles[ids.indexOf(queue[0])], persona);
    const { checked } = saved;
    const same = checked && isComplete(puzzle, checked.answer) && checkAnswer(puzzle, checked.answer) === checked.ok;
    return { ...saved, seenCards: Math.min(saved.seenCards, level.cards.length), checked: same ? checked : null };
  } catch {
    return null;
  }
}

/** A remark in brackets after a quoted answer is about the answer, not part of it. */
export function splitRemark(text: string): { answer: string; remark?: string } {
  const found = /^([\s\S]*["”])\s*\(([^()]+)\)\.?$/.exec(text.trim());
  return found ? { answer: found[1], remark: found[2] } : { answer: text };
}

/**
 * A quoted answer that is laid out, as a list or under bold labels, loses its quote marks: `"• `
 * reads as a typing error, and beside a list without them so does a lone `"` before a label.
 */
export function unquoteList(text: string): string {
  return text
    .replace(/^["“]((?:[-•] [^\n]*\n)*[-•] [^\n]*?)["”]$/gm, "$1")
    .replace(/^["“](\*\*[^*\n]+:\*\*[\s\S]*)["”]$/, "$1");
}

/** The answers under one question look alike: when one of them loses its quote marks, they all do. */
export function unquoteAlike(answers: string[]): string[] {
  if (answers.every((a) => unquoteList(a) === a)) return answers;
  return answers.map((a) => a.replace(/^["“]([\s\S]*)["”]$/, "$1"));
}

/** The punctuation a sentence part starts with, which must stay on the line of the gap before it. */
export function leadingPunctuation(text: string): [mark: string, rest: string] {
  const [mark = ""] = /^[.,;:!?)]+/.exec(text) ?? [];
  return [mark, text.slice(mark.length)];
}

/** Days are local calendar dates as "YYYY-MM-DD". */
function dayNumber(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function nextStreak(current: number, lastDay: string | null, today: string): number {
  if (!lastDay) return 1;
  const gap = dayNumber(today) - dayNumber(lastDay);
  if (gap <= 0) return Math.max(current, 1);
  if (gap === 1) return current + 1;
  return 1;
}

export function localDay(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Deterministic shuffle so server and client render the same order. */
export function shuffled<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The options in `keep` first, the others after them; each group keeps its order. */
export function keptTogether<T extends { id: string }>(options: T[], keep: (string | null)[]): T[] {
  const aside = (o: T) => (keep.includes(o.id) ? 0 : 1);
  return [...options].sort((a, b) => aside(a) - aside(b));
}

/** Share of puzzles that were right on the first try, as a whole percentage. */
export function accuracyPct(total: number, missed: number): number {
  return total === 0 ? 100 : Math.round(((total - Math.min(missed, total)) / total) * 100);
}

/**
 * The card to show before the next puzzle, or null. Cards are read in order;
 * one is due once `afterPuzzle` puzzles have been tried.
 */
export function dueCard(level: Level, seenCards: number, triedPuzzles: number): Card | null {
  const card = level.cards[seenCards];
  return card && card.afterPuzzle <= triedPuzzles ? card : null;
}
