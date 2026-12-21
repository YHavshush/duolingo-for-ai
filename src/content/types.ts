// Lesson content model. All answers are known in advance: no live AI grading in the beta.

export type Chip = { id: string; text: string };

export type PickBetter = {
  kind: "pick-better";
  question: string;
  options: [Chip, Chip];
  correctId: string;
  /** Pre-written AI output for each option, shown side by side after answering. */
  outputs: Record<string, string>;
  why: string;
};

export type OrderPrompt = {
  kind: "order";
  question: string;
  /** Blocks in the correct order; the player sees them shuffled. */
  blocks: Chip[];
  why: string;
};

export type FillBlank = {
  kind: "fill";
  question: string;
  /** Prompt text with "___" marking each blank, in order. */
  template: string;
  chips: Chip[];
  /** Correct chip id per blank, in order. */
  answerIds: string[];
  why: string;
};

export type SpotFlaw = {
  kind: "spot-flaw";
  question: string;
  prompt: string;
  options: Chip[];
  correctId: string;
  why: string;
};

export type Info = {
  kind: "info";
  title: string;
  body: string;
};

export type Step = PickBetter | OrderPrompt | FillBlank | SpotFlaw | Info;
export type Puzzle = Exclude<Step, Info>;

export type Answer =
  | { kind: "pick-better"; chosenId: string }
  | { kind: "order"; orderedIds: string[] }
  | { kind: "fill"; chosenIds: string[] }
  | { kind: "spot-flaw"; chosenId: string };

export type Level = {
  id: number;
  title: string;
  goal: string;
  steps: Step[];
  /** Short message shown on the result screen. */
  outro?: string;
};
