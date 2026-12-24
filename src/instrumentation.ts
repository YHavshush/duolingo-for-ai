import type { Instrumentation } from "next";
import { kindOf, placeOf } from "@/lib/analytics/crash";
import { sendToPostHog } from "@/lib/analytics/posthog";

/**
 * Next calls this when a page or route breaks on the server. Reports the kind of error, the place
 * in our code and the route's file name; never the message, the address, the headers or the body.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  try {
    await sendToPostHog(key, {
      event: "server_crashed",
      distinctId: crypto.randomUUID(),
      props: { kind: kindOf(error), at: placeOf(error), route: context.routePath, type: context.routeType },
    });
  } catch (failure) {
    console.warn("Stats failed (server_crashed):", (failure as Error).message);
  }
};
