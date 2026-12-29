import type { Persona } from "@/content/types";

export const MAX_PROMPT_LENGTH = 4000;

export type CoachInput = { levelId: string; persona: Persona; prompt: string };

export type CoachPart = {
  /** Stable key of the rubric part. */
  id: string;
  label: string;
  found: boolean;
  /** The exact piece of the learner's prompt that does this part; only for found parts, and not always. */
  quote?: string;
  /** How to add it; only set when the part is missing. */
  tip?: string;
};

/**
 * How a summary starts when the prompt asks for something else than the task. The model is told
 * to put a colon behind it, the app's own heading a full stop.
 */
export const OFF_TASK = "Dit past nog niet bij de opdracht";

export type CoachFeedback = {
  /** One or two short Dutch sentences. */
  summary: string;
  parts: CoachPart[];
  /** Things to look at that are not part of the rubric. */
  warnings: string[];
  /** Made with fixed word rules, which can miss a part that is there. */
  simple?: boolean;
};

/**
 * Gives feedback on a prompt the learner typed. Server-side only: an implementation
 * backed by a model may need secrets. Today there is one, the local rule-based coach.
 */
export interface PromptCoach {
  review(input: CoachInput): Promise<CoachFeedback>;
}
