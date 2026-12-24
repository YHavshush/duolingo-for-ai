import { isStopToken } from "@/lib/reminder";
import { supabaseEnv } from "@/lib/supabase/env";

/** For mail apps that open the link instead of posting to it: the page asks first. */
export function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  return Response.redirect(new URL(isStopToken(token) ? `/herinnering?stop=${token}` : "/herinnering", url), 303);
}

/** Stops the reminder e-mails of one person. Called by the stop page and by mail apps (one-click unsubscribe). */
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!isStopToken(token)) return new Response(null, { status: 400 });
  const env = supabaseEnv();
  if (!env) return new Response(null, { status: 503 });
  try {
    const response = await fetch(`${env.url}/rest/v1/rpc/stop_reminder`, {
      method: "POST",
      headers: { apikey: env.key, "content-type": "application/json" },
      body: JSON.stringify({ p_token: token }),
    });
    // The same answer for an unknown token: it does not tell whether one exists.
    return new Response(null, { status: response.ok ? 204 : 502 });
  } catch {
    return new Response(null, { status: 502 });
  }
}
