const HOST = "https://eu.i.posthog.com";

type Outgoing = { event: string; distinctId: string; props: Record<string, unknown> };

/**
 * Hands one event to PostHog (EU), https://posthog.com/docs/api/capture-v1. Server-side only.
 * The request comes from our server, so PostHog never sees the player's IP address or browser.
 * Throws when PostHog did not take the event.
 */
export async function sendToPostHog(key: string, { event, distinctId, props }: Outgoing) {
  const now = new Date().toISOString();
  const uuid = crypto.randomUUID();
  // PostHog takes its own AI events on a separate address.
  const path = event.startsWith("$ai_") ? "/i/v1/ai/events" : "/i/v1/analytics/events";
  const response = await fetch(`${HOST}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": "app-server/1.0",
      "PostHog-Sdk-Info": "app-server/1.0",
      "PostHog-Request-Id": crypto.randomUUID(),
      "PostHog-Attempt": "1",
      "PostHog-Request-Timestamp": now,
    },
    body: JSON.stringify({
      created_at: now,
      batch: [
        {
          event,
          uuid,
          distinct_id: distinctId,
          timestamp: now,
          options: { process_person_profile: false },
          // The location would be our server's, not the player's.
          properties: {
            ...props,
            environment: process.env.VERCEL_ENV ?? "local",
            version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7),
            $geoip_disable: true,
          },
        },
      ],
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`PostHog answered ${response.status}`);
  const { results } = (await response.json()) as { results?: Record<string, { result: string; details?: string }> };
  const outcome = results?.[uuid];
  // A "warning" is stored too.
  if (outcome?.result !== "ok" && outcome?.result !== "warning") throw new Error(`PostHog result ${outcome?.result}: ${outcome?.details}`);
}
