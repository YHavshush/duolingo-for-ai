// Small helpers so level files stay close to the curriculum text.
import type {
  BetterPuzzle,
  BuildPuzzle,
  Card,
  CheckFirstPuzzle,
  FillPuzzle,
  GapPart,
  HotspotId,
  Item,
  Level,
  MissingPuzzle,
  Output,
  PerPersona,
  Puzzle,
  PuzzleSlot,
  SteerPuzzle,
  TapPuzzle,
  Tool,
  TrueFalsePuzzle,
  TrueToSourcePuzzle,
  YourTurn,
} from "./types";

export function per<T>(kantoor: T, student: T): PerPersona<T> {
  return { kantoor, student };
}

export function same<T>(value: T): PerPersona<T> {
  return { kantoor: value, student: value };
}

const LETTERS = "abcdefgh";

function lettered(texts: string[]): Item[] {
  return texts.map((text, i) => ({ id: LETTERS[i], text }));
}

/** Throws at load time when content points at something that is not there. */
function idOf(items: Item[], text: string): string {
  const found = items.find((i) => i.text === text);
  if (!found) throw new Error(`Unknown answer "${text}"`);
  return found.id;
}

type ChoiceInput = {
  question: string;
  context?: string;
  source?: string;
  options: string[];
  /** Letter of the right option. */
  correct: string;
  why: string;
};

function choice({ options, correct, ...rest }: ChoiceInput) {
  const keepOrder = /\b[ABC]\b/.test(rest.why);
  return { ...rest, options: lettered(options), correctId: correct, ...(keepOrder ? { keepOrder } : {}) };
}

/** Outputs in option order (A, B, C); strings have no fixed tool. */
function byLetter(outputs: (string | Output)[]): Record<string, Output> {
  return Object.fromEntries(outputs.map((o, i) => [LETTERS[i], typeof o === "string" ? { text: o } : o]));
}

export function says(tool: Tool, text: string): Output {
  return { tool, text };
}

export function beter(
  input: ChoiceInput & { outputs?: (string | Output)[] },
): BetterPuzzle {
  const { outputs, ...rest } = input;
  return {
    type: "welke-is-beter",
    ...choice(rest),
    ...(outputs ? { outputs: byLetter(outputs) } : {}),
  };
}

export function checkEerst(input: ChoiceInput): CheckFirstPuzzle {
  return { type: "wat-check-je-eerst", ...choice(input) };
}

export function stuurBij(input: ChoiceInput & { results?: (string | Output)[] }): SteerPuzzle {
  const { results, ...rest } = input;
  return { type: "stuur-bij", ...choice(rest), ...(results ? { results: byLetter(results) } : {}) };
}

export function kloptDit(input: {
  question: string;
  source?: string;
  tool?: Tool;
  sentences: string[];
  /** Number of the unsupported sentence, starting at 1. */
  correct: number;
  why: string;
}): TrueToSourcePuzzle {
  const { sentences, correct, ...rest } = input;
  return {
    type: "klopt-dit",
    ...rest,
    options: sentences.map((text, i) => ({ id: String(i + 1), text })),
    correctId: String(correct),
  };
}

export function waarTikJe(input: {
  question: string;
  context: string;
  screen?: "desktop" | "phone";
  historyTitle?: string;
  /** Tappable elements; the first one is the right one. */
  hotspots: [HotspotId, string][];
  why: string;
}): TapPuzzle {
  const { hotspots, screen = "desktop", historyTitle = "Weekplanning", ...rest } = input;
  return {
    type: "waar-tik-je",
    screen,
    historyTitle,
    ...rest,
    options: hotspots.map(([id, text]) => ({ id, text })),
    correctId: hotspots[0][0],
  };
}

export function watMist(input: {
  question: string;
  context?: string;
  prompt?: string;
  options: string[];
  correct: string[];
  multiple?: boolean;
  why: string;
}): MissingPuzzle {
  const { options, correct, multiple = false, ...rest } = input;
  const items = lettered(options);
  return { type: "wat-mist-er", ...rest, options: items, correctIds: correct.map((c) => idOf(items, c)), multiple };
}

export function vulAan(input: {
  question: string;
  context?: string;
  source?: string;
  template: string;
  chips: string[];
  answers: string[];
  why: string;
}): FillPuzzle {
  const { chips, answers, ...rest } = input;
  const items = chips.map((text, i) => ({ id: `c${i + 1}`, text }));
  return { type: "vul-aan", ...rest, chips: items, answerIds: answers.map((a) => idOf(items, a)) };
}

export function bouw(input: {
  question: string;
  context?: string;
  template: string;
  /** Per gap, in template order: the part, one vague option and two good ones. */
  gaps: [part: GapPart, weak: string, good: string, alsoGood: string][];
  why: string;
}): BuildPuzzle {
  const gaps = input.gaps.map(([part, weak, ...good]) => ({
    part,
    options: [{ id: "a", text: weak, weak: true }, ...good.map((text, i) => ({ id: LETTERS[i + 1], text }))],
  }));
  return { ...input, type: "bouw", gaps };
}

export function waarNietWaar(
  statements: [text: string, isTrue: boolean, why: string][],
  extra: { context?: string } = {},
): TrueFalsePuzzle {
  return {
    type: "waar-of-niet-waar",
    question: "Waar of niet waar?",
    ...extra,
    statements: statements.map(([text, isTrue, why], i) => ({ id: String(i + 1), text, isTrue, why })),
  };
}

function mapping<T extends "wat-is-dit-stuk" | "koppel" | "sorteer" | "welke-functie">(type: T) {
  return (input: {
    question: string;
    context?: string;
    targets: string[];
    /** [item text, target text] */
    items: [string, string][];
    why: string;
  }) => {
    const targets = input.targets.map((text, i) => ({ id: `t${i + 1}`, text }));
    return {
      type,
      question: input.question,
      ...(input.context ? { context: input.context } : {}),
      targets,
      items: input.items.map(([text, target], i) => ({ id: String(i + 1), text, targetId: idOf(targets, target) })),
      why: input.why,
    };
  };
}

export const watIsDitStuk = mapping("wat-is-dit-stuk");
export const koppel = mapping("koppel");
export const sorteer = mapping("sorteer");
export const welkeFunctie = mapping("welke-functie");

export function card(afterPuzzle: number, text: string | PerPersona<string>, extra: Partial<Card> = {}): Card {
  return { afterPuzzle, text: typeof text === "string" ? same(text) : text, ...extra };
}

/** "Jouw beurt" with one shared instruction and a prompt per persona. */
export function jouwBeurt(
  intro: string,
  kantoor: string,
  student: string,
  then?: { text: string; kantoor?: string; student?: string },
): PerPersona<YourTurn> {
  const turn = (prompt: string, next?: string): YourTurn => ({
    intro,
    prompt,
    ...(then ? { then: { text: then.text, ...(next ? { prompt: next } : {}) } } : {}),
  });
  return per(turn(kantoor, then?.kantoor), turn(student, then?.student));
}

/** Puts one line above a question that explains a new word in it. */
export function withTip(tip: string, puzzle: Puzzle | PerPersona<Puzzle>): PerPersona<Puzzle> & { tip: string } {
  return { ...("type" in puzzle ? same(puzzle) : puzzle), tip };
}

type LevelInput = Omit<Level, "puzzles" | "kind" | "section" | "verify"> & {
  verify?: string[];
  /** A single puzzle is shared by both personas. */
  puzzles: ((Puzzle | (PerPersona<Puzzle> & { tip?: string })) & { id?: string })[];
};

export function level({ puzzles, verify = [], ...rest }: LevelInput): Level {
  const [section, number] = rest.id.split(".");
  // A question added later has an id of its own and takes no number: saved reviews ask the same as before.
  let numbered = 0;
  return {
    ...rest,
    section: Number(section),
    kind: number === "check" ? "check" : "level",
    verify,
    puzzles: puzzles.map(({ id, ...p }): PuzzleSlot => {
      const slotId = id ?? `${rest.id}-p${++numbered}`;
      return { id: slotId, ...("type" in p ? same(p) : p) };
    }),
  };
}
