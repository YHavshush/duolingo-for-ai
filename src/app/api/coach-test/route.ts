// TEMPORARY: check quotes and example answer against Cloudflare. Remove right after.
import { modelConfig } from "@/lib/coach";
import { cloudflareAnswer, cloudflareCoach } from "@/lib/coach/cloudflare";

const P1 = "Je bent mijn assistent. Maak uit de berichten hieronder een overzicht voor maandag: wie is er afwezig, welke deadlines zijn er deze week en wat moet ik zelf doen. Maximaal 10 regels, in drie kopjes.";
const P2 = "schrijf een mail naar Mark dat het project Zuid twee weken later klaar is, vriendelijk maar duidelijk, kort";

export async function GET(request: Request) {
  const key = process.env.COACH_TEST_KEY;
  const config = modelConfig();
  if (process.env.VERCEL_ENV !== "preview" || !key || new URL(request.url).searchParams.get("key") !== key || !config) {
    return new Response("Not found", { status: 404 });
  }
  const coach = cloudflareCoach(config);
  const out: Record<string, unknown> = {};
  try { out.fb1 = await coach.review({ levelId: "1.10", persona: "kantoor", prompt: P1 }); } catch (e) { out.fb1 = String(e); }
  try { out.fb2 = await coach.review({ levelId: "1.5", persona: "kantoor", prompt: P2 }); } catch (e) { out.fb2 = String(e); }
  try { out.answer2 = await cloudflareAnswer(config, P2); } catch (e) { out.answer2 = String(e); }
  return Response.json(out);
}
