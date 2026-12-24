import { PostHog } from "posthog-node";

let client: PostHog | null = null;
let hasWarned = false;

/** Server-side PostHog client. Null when PostHog is not configured. */
export function getPostHogClient(): PostHog | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
  if (!token || !host) {
    if (!hasWarned && process.env.NODE_ENV !== "production") {
      hasWarned = true;
      const missing = token ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN";
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    return null;
  }

  // Route handlers are short-lived: send at once, and never hold a response for long.
  client ??= new PostHog(token, {
    host,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 2000,
    fetchRetryCount: 0,
    enableExceptionAutocapture: true,
  });
  return client;
}

/**
 * Runs a request's work as the browser's current person and session, so events and
 * exceptions captured inside inherit both. The headers come from the client: fine for
 * analytics, never for authorisation.
 */
export function withRequestIdentity<T>(request: Request, work: () => T): T {
  const posthog = getPostHogClient();
  if (!posthog) return work();
  return posthog.withContext(
    {
      distinctId: request.headers.get("x-posthog-distinct-id") ?? undefined,
      sessionId: request.headers.get("x-posthog-session-id") ?? undefined,
    },
    work,
  );
}
