import { cleanEvent } from "@/lib/analytics/events";
import { sendLater } from "@/lib/analytics/server";
import { UUID } from "@/lib/analytics/visitor";
import { allowRequest, clientIp } from "@/lib/coach/rateLimit";

/** Per address, and an office or school shares one. Keeps one address from filling the PostHog quota. */
const PER_MINUTE = 300;

/** Takes one event from the app, lets only known values through and passes it on. */
export async function POST(request: Request) {
  // Its own key: measuring never uses up what the address may ask the coach.
  if (!allowRequest(`stats:${clientIp(request)}`, Date.now(), PER_MINUTE)) return new Response(null, { status: 429 });
  const body: unknown = await request.json().catch(() => null);
  const { id, linked, event, props } = (body ?? {}) as Record<string, unknown>;
  const clean = cleanEvent(event, props);
  if (typeof id !== "string" || !UUID.test(id) || !clean) return new Response(null, { status: 400 });

  sendLater(clean.event, id, { ...clean.props, linked: linked === true });
  return new Response(null, { status: 204 });
}
