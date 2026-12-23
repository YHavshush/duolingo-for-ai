import { getCoach } from "@/lib/coach";
import { getLevel } from "@/content/levels";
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
    return Response.json({ error: "Ongeldige vraag." }, { status: 400 });
  }
  return Response.json(await getCoach().review({ levelId, persona: persona as Persona, prompt }));
}
