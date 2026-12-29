import { modelConfig } from "@/lib/coach";
import { cloudflareAnswer } from "@/lib/coach/cloudflare";
import { allowRequest, clientIp } from "@/lib/coach/rateLimit";
import { MAX_PROMPT_LENGTH } from "@/lib/coach/types";

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Runs the learner's prompt on the model, only after a yes to AI feedback. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const { prompt, aiConsent } = (body ?? {}) as Record<string, unknown>;
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > MAX_PROMPT_LENGTH) {
    return fail(400, "Ongeldige vraag.");
  }
  const config = modelConfig();
  if (aiConsent !== true || !config) return fail(403, "Niet beschikbaar.");
  // The same counter as the feedback itself.
  if (!allowRequest(clientIp(request))) return fail(429, "Even te druk.");
  try {
    return Response.json({ answer: await cloudflareAnswer(config, prompt) });
  } catch (error) {
    // Never log the prompt or the answer: they are the learner's text.
    console.warn("Coach answer failed:", (error as Error).name);
    return fail(502, "Geen antwoord.");
  }
}
