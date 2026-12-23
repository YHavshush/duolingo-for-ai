import { getCoach } from "@/lib/coach";
import { localCoach } from "@/lib/coach/local";
import { allowRequest } from "@/lib/coach/rateLimit";
import { getLevel } from "@/content/levels";
import { PERSONAS, type Persona } from "@/content/types";

export const MAX_PROMPT_LENGTH = 4000;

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
  // Vercel sets x-forwarded-for. Over the limit the learner still gets feedback, without using the model.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const coach = aiConsent === true && allowRequest(ip) ? getCoach() : localCoach;
  return Response.json(await coach.review({ levelId, persona: persona as Persona, prompt }));
}
