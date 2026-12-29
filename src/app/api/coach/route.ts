import { countCoach } from "@/lib/analytics/server";
import { getCoach, modelConfig } from "@/lib/coach";
import { localCoach } from "@/lib/coach/local";
import { allowRequest, clientIp } from "@/lib/coach/rateLimit";
import { getLevel } from "@/content/levels";
import { PERSONAS, type Persona } from "@/content/types";
import { MAX_PROMPT_LENGTH } from "@/lib/coach/types";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const { levelId, persona, prompt, aiConsent } = (body ?? {}) as Record<string, unknown>;
  if (
    typeof levelId !== "string" ||
    !getLevel(levelId) ||
    !PERSONAS.includes(persona as Persona) ||
    typeof prompt !== "string" ||
    !prompt.trim() ||
    prompt.length > MAX_PROMPT_LENGTH
  ) {
    return Response.json({ error: "Ongeldige vraag." }, { status: 400 });
  }
  // Without an explicit yes the text stays with us (rule-based coach).
  // Over the limit the learner still gets feedback, without using the model.
  const ip = clientIp(request);
  const useModel = aiConsent === true && allowRequest(ip);
  if (aiConsent === true && !useModel) countCoach(levelId, "simple", "limit");
  const coach = useModel ? getCoach() : localCoach;
  const feedback = await coach.review({ levelId, persona: persona as Persona, prompt });
  // Tells the screen whether it may offer the example answer (./answer).
  return Response.json(useModel && modelConfig() ? { ...feedback, canAnswer: true } : feedback);
}
