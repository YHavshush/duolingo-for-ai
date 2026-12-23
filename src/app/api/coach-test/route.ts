// TEMPORARY: re-test of two coach misses. Remove right after.
import { cloudflareCoach } from "@/lib/coach/cloudflare";

const CASES = [
  ["1.10", "Je bent mijn assistent. Maak uit de berichten hieronder een overzicht voor maandag: wie is er afwezig, welke deadlines zijn er deze week en wat moet ik zelf doen. Maximaal 10 regels, in drie kopjes."],
  ["1.2", "Which of these two quotes is better? Answer in Dutch please"],
] as const;

export async function GET(request: Request) {
  const key = process.env.COACH_TEST_KEY;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (process.env.VERCEL_ENV !== "preview" || !key || new URL(request.url).searchParams.get("key") !== key || !accountId || !token) {
    return new Response("Not found", { status: 404 });
  }
  const coach = cloudflareCoach({ accountId, token });
  const out = [];
  for (const [levelId, prompt] of CASES) {
    try { out.push({ levelId, feedback: await coach.review({ levelId, persona: "kantoor", prompt }) }); }
    catch (e) { out.push({ levelId, error: e instanceof Error ? e.message : String(e) }); }
  }
  return Response.json(out);
}
