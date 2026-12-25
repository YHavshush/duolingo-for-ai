// Curriculum content model. All answers are known in advance: no live AI grading in the beta.
//
// Text conventions:
// - Card and question text may hold light markdown (**bold**, *italic*) and newlines.
// - In example AI output, text inside double quotes is the assistant's own words;
//   unquoted text describes what the answer looks like.
// - "___" in a fill template marks one blank.

export const PERSONAS = ["kantoor", "student"] as const;
export type Persona = (typeof PERSONAS)[number];

export type PerPersona<T> = Record<Persona, T>;

export type Tool = "ChatGPT" | "Gemini" | "Copilot" | "Claude";

export type Item = { id: string; text: string };

/** Example answer. Without a tool the app may rotate the name shown. */
export type Output = { tool?: Tool; text: string };

type Base = {
  question: string;
  /** Situation that goes with the question. */
  context?: string;
  /** Material the learner reads: messages, notes, a source. */
  source?: string;
};

/** A puzzle with exactly one right option. */
type SingleChoice = Base & {
  options: Item[];
  correctId: string;
  why: string;
  /** Set when the feedback names option letters, so A/B/C must not be shuffled. */
  keepOrder?: boolean;
};

export type BetterPuzzle = SingleChoice & {
  type: "welke-is-beter";
  /** Later question that both outputs answer. */
  followUp?: string;
  /** Example output per option id, shown after answering. */
  outputs?: Record<string, Output>;
};

export type CheckFirstPuzzle = SingleChoice & { type: "wat-check-je-eerst" };

export type SteerPuzzle = SingleChoice & {
  type: "stuur-bij";
  /** What happens after sending each option. */
  results?: Record<string, Output>;
};

/** Sentences keep their order and are numbered 1..n; correctId is the unsupported one. */
export type TrueToSourcePuzzle = SingleChoice & { type: "klopt-dit"; tool?: Tool };

export type HotspotId = "new-chat" | "history-item" | "history" | "attach" | "model-picker" | "send" | "menu";

/** Mock screen: options are the tappable elements. */
export type TapPuzzle = SingleChoice & {
  type: "waar-tik-je";
  screen: "desktop" | "phone";
  /** Name of the earlier chat in the list. */
  historyTitle: string;
  options: (Item & { id: HotspotId })[];
};

/** Tap everything that is missing; one or more options are correct. */
export type MissingPuzzle = Base & {
  type: "wat-mist-er";
  /** The weak prompt under discussion. */
  prompt?: string;
  options: Item[];
  correctIds: string[];
  multiple: boolean;
  why: string;
};

export type FillPuzzle = Base & {
  type: "vul-aan";
  template: string;
  chips: Item[];
  /** Correct chip id per blank, in order. */
  answerIds: string[];
  why: string;
};

/** The building blocks a "bouw" gap can hold. */
export type GapPart = "taak" | "context" | "vorm" | "resultaat";

/** One gap: three options, exactly one of them deliberately vague (`weak`). */
export type BuildGap = { part: GapPart; options: (Item & { weak?: boolean })[] };

/** Build a prompt: each "___" in the template is a gap, filled with an option or own words. */
export type BuildPuzzle = Base & { type: "bouw"; template: string; gaps: BuildGap[]; why: string };

export type Statement = Item & { isTrue: boolean; why: string };

export type TrueFalsePuzzle = Base & { type: "waar-of-niet-waar"; statements: Statement[] };

/** Every item gets exactly one target; a target may be used more than once or not at all. */
type Mapping = Base & {
  items: (Item & { targetId: string })[];
  targets: Item[];
  why: string;
};

export type LabelPuzzle = Mapping & { type: "wat-is-dit-stuk" };
export type MatchPuzzle = Mapping & { type: "koppel" };
/** Sort into bins (usually two). */
export type SortPuzzle = Mapping & { type: "sorteer" };
/** Match a task to a model or a feature. */
export type FeaturePuzzle = Mapping & { type: "welke-functie" };

export type Puzzle =
  | BetterPuzzle
  | CheckFirstPuzzle
  | SteerPuzzle
  | TrueToSourcePuzzle
  | TapPuzzle
  | MissingPuzzle
  | FillPuzzle
  | BuildPuzzle
  | TrueFalsePuzzle
  | LabelPuzzle
  | MatchPuzzle
  | SortPuzzle
  | FeaturePuzzle;

export type PuzzleType = Puzzle["type"];

/** One slot in a level. Both personas always have a puzzle; it may be the same one. */
export type PuzzleSlot = {
  id: string;
  /** One line above the question that explains a new word in it. Never a hint at the answer. */
  tip?: string;
} & PerPersona<Puzzle>;

/** The building blocks and other prompt parts that have a fixed colour in the app. */
export type PartName = "taak" | "context" | "vorm" | "voorbeeld" | "lezer";

/** One message and its answer. ** ** marks the words that make the difference. */
export type Exchange = { label: string; ask: string; answer: string; good?: boolean };

/** Opens a level: what the level teaches, seen in one or two short chats. */
export type Example = {
  /** Colours the marked words like this part everywhere else in the app. */
  part?: PartName;
  /** Heading; without one it asks to spot the difference. */
  title?: string;
  talk: Exchange[];
};

export const KEEP_ICONS = [
  "alert", "bolt", "chat", "check", "clock", "doc", "eye", "folder", "grid", "layers", "list", "lock", "motor",
  "pencil", "person", "phone", "plus", "question", "refresh", "ruler", "search", "send", "shield", "star", "target", "work",
] as const;
export type KeepIconName = (typeof KEEP_ICONS)[number];

/** The card a learner earns with a level: what everyone reads after the last question, also without a mistake. */
export type KeepCard = { title: string; part?: PartName; points: { icon: KeepIconName; text: string }[] };

/** Description of the generic assistant screen drawn on a card. */
export type MockScreen = {
  sidebar: string[];
  modelPicker: string;
  callouts: string[];
  caption: string;
};

/** One point of an explanation, drawn as its own block with an icon. */
export type Tile = { icon?: KeepIconName; title: string; text?: string };

export type Card = {
  /** 0 = before the first puzzle, n = after puzzle n. */
  afterPuzzle: number;
  text: PerPersona<string>;
  /** Date of the product facts on this card (DD-MM-YYYY). */
  asOf?: string;
  /** Shows it before telling it. `text` is then the short explanation under it. */
  example?: PerPersona<Example>;
  screen?: MockScreen;
  /** The points of the explanation; `text` is then only the heading and a line above them. */
  tiles?: Tile[];
  /** A closing line under the tiles. */
  foot?: string;
};

export type YourTurn = {
  intro: string;
  /** Copyable prompt, not graded. */
  prompt: string;
  /** Second step, with or without a second prompt. */
  then?: { text: string; prompt?: string };
};

export type AppQuestion = {
  question: string;
  options: string[];
  followUp: { question: string; options: string[] };
};

export type Level = {
  /** "0.1" .. "1.10", plus "0.check" and "1.check". */
  id: string;
  section: number;
  kind: "level" | "check";
  title: string;
  /** "Je leert"; a check may have none. */
  learn?: string;
  cards: Card[];
  puzzles: PuzzleSlot[];
  remember?: KeepCard;
  yourTurn: PerPersona<YourTurn>;
  /** Editor notes on facts to check before release. Never shown to learners. */
  verify: string[];
  /** Material for the whole level that stays available while playing. */
  source?: PerPersona<string>;
  /** Ungraded question the app may remember. */
  appQuestion?: AppQuestion;
  /** Text for the screen after the level. */
  outro?: string;
};
