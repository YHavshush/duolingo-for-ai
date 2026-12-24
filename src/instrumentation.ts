import type { Instrumentation } from "next";
import { getPostHogClient } from "@/lib/posthog-server";

// Next.js calls this when a Server Component, Route Handler or Server Action throws.
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  const distinctId = request.headers["x-posthog-distinct-id"];
  const sessionId = request.headers["x-posthog-session-id"];

  await getPostHogClient()
    ?.captureExceptionImmediate(error, {
      distinctId: typeof distinctId === "string" ? distinctId : undefined,
      properties: {
        $session_id: typeof sessionId === "string" ? sessionId : undefined,
        route_path: context.routePath,
        route_type: context.routeType,
      },
    })
    .catch(() => {});
};
