import { cleanEvent } from "@/lib/analytics/events";
import { sendLater } from "@/lib/analytics/server";
import { UUID } from "@/lib/analytics/visitor";

/** Takes one event from the app, lets only known values through and passes it on. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const { id, linked, event, props } = (body ?? {}) as Record<string, unknown>;
  const clean = cleanEvent(event, props);
  if (typeof id !== "string" || !UUID.test(id) || !clean) return new Response(null, { status: 400 });

  sendLater(clean.event, id, { ...clean.props, linked: linked === true });
  return new Response(null, { status: 204 });
}
