import type { Persona } from "@/content/types";

export type CoachInput = { levelId: string; persona: Persona; prompt: string };

export type CoachPart = {
  /** Stable key of the rubric part. */
  id: string;
  label: string;
  found: boolean;
  /** How to add it; only set when the part is missing. */
  tip?: string;
};

export type CoachFeedback = {
  /** One or two short Dutch sentences. */
  summary: string;
  parts: CoachPart[];
  /** Things to look at that are not part of the rubric. */
  warnings: string[];
};

/**
 * Gives feedback on a prompt the learner typed. Server-side only: an implementation
 * backed by a model may need secrets. Today there is one, the local rule-based coach.
 */
export interface PromptCoach {
  review(input: CoachInput): Promise<CoachFeedback>;
}
