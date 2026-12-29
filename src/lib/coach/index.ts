import { countCoach, problemOf } from "@/lib/analytics/server";
import { cloudflareCoach, type CloudflareConfig } from "./cloudflare";
import { localCoach } from "./local";
import type { PromptCoach } from "./types";

export type { CoachFeedback, CoachInput, CoachPart, PromptCoach } from "./types";

/** Any failure of `primary` (network, timeout, 429, daily limit, bad output) gives the backup's answer. */
function withFallback(primary: PromptCoach, backup: PromptCoach): PromptCoach {
  return {
    async review(input) {
      try {
        const feedback = await primary.review(input);
        countCoach(input.levelId, "model", "ok");
        return feedback;
      } catch (error) {
        // Never log the prompt: it is the learner's text.
        // A SyntaxError message can quote the model's answer, so only its name is logged.
        const { name, message } = error as Error;
        console.warn("Coach fallback:", name === "SyntaxError" ? name : `${name}: ${message}`);
        countCoach(input.levelId, "simple", problemOf(error));
        return backup.review(input);
      }
    },
  };
}

/** The model's keys, or null when the deployment has none. Server-side only. */
export function modelConfig(): CloudflareConfig | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  return accountId && token ? { accountId, token } : null;
}

/** The one place to choose a provider. Server-side only. */
export function getCoach(): PromptCoach {
  const config = modelConfig();
  return config ? withFallback(cloudflareCoach(config), localCoach) : localCoach;
}
