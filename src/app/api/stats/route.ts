import { cleanEvent } from "@/lib/analytics/events";
import { sendLater } from "@/lib/analytics/server";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Takes one event from the app, lets only known values through and passes it on. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const { id, event, props } = (body ?? {}) as Record<string, unknown>;
  const clean = cleanEvent(event, props);
  if (typeof id !== "string" || !UUID.test(id) || !clean) return new Response(null, { status: 400 });

  sendLater(clean.event, id, clean.props);
  return new Response(null, { status: 204 });
}
