import { getCoach } from "@/lib/coach";
import { getLevel } from "@/content/levels";
import { logToPostHog } from "@/lib/posthog-logs";
import { getPostHogClient, withRequestIdentity } from "@/lib/posthog-server";
import { PERSONAS, type Persona } from "@/content/types";

export const MAX_PROMPT_LENGTH = 4000;

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const { levelId, persona, prompt } = (body ?? {}) as Record<string, unknown>;
  if (
    typeof levelId !== "string" ||
    !getLevel(levelId) ||
    !PERSONAS.includes(persona as Persona) ||
    typeof prompt !== "string" ||
    !prompt.trim() ||
    prompt.length > MAX_PROMPT_LENGTH
  ) {
    logToPostHog(request, "warn", "prompt review rejected", { status: 400 });
    return Response.json({ error: "Ongeldige vraag." }, { status: 400 });
  }
  return withRequestIdentity(request, async () => {
    const startedAt = Date.now();
    const logAttributes = { level_id: levelId, persona: persona as Persona };
    let feedback;
    try {
      feedback = await getCoach().review({ levelId, persona: persona as Persona, prompt });
    } catch (error) {
      logToPostHog(request, "error", "prompt review failed", {
        ...logAttributes,
        duration_ms: Date.now() - startedAt,
        error_name: error instanceof Error ? error.name : "unknown",
      });
      throw error;
    }
    logToPostHog(request, "info", "prompt review completed", {
      ...logAttributes,
      duration_ms: Date.now() - startedAt,
      warning_count: feedback.warnings.length,
    });
    const posthog = getPostHogClient();
    // The prompt is the learner's own text, so only its size and the outcome are sent.
    posthog?.capture({
      event: "prompt_reviewed",
      properties: {
        level_id: levelId,
        persona,
        prompt_length: prompt.length,
        parts_found: feedback.parts.filter((part) => part.found).length,
        parts_total: feedback.parts.length,
        warning_count: feedback.warnings.length,
      },
    });
    await posthog?.flush().catch(() => {});
    return Response.json(feedback);
  });
}
