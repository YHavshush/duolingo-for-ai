import { localCoach } from "./local";
import type { PromptCoach } from "./types";

export type { CoachFeedback, CoachInput, CoachPart, PromptCoach } from "./types";

/** The one place to swap in another provider. */
export function getCoach(): PromptCoach {
  return localCoach;
}
