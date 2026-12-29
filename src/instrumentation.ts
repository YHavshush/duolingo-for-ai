import type { Instrumentation } from "next";
import { kindOf, placeOf } from "@/lib/analytics/crash";
import { sendToPostHog } from "@/lib/analytics/posthog";

type VercelRequest = { get?: () => { waitUntil?: (task: Promise<unknown>) => void } | undefined };

/**
 * Keeps a Vercel function alive until the task is done. Next does not wait for this hook when a page breaks,
 * and `after` throws there. Same as `waitUntil` in @vercel/functions; does nothing outside Vercel.
 */
function keepAlive(task: Promise<unknown>) {
  const request = (globalThis as { [key: symbol]: VercelRequest | undefined })[Symbol.for("@vercel/request-context")];
  request?.get?.()?.waitUntil?.(task);
}

/**
 * Next calls this when a page or route breaks on the server. Reports the kind of error, the place
 * in our code and the route's file name; never the message, the address, the headers or the body.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const failed = (failure: unknown) => console.warn("Stats failed (server_crashed):", (failure as Error).message);
  try {
    const sending = sendToPostHog(key, {
      event: "server_crashed",
      distinctId: crypto.randomUUID(),
      props: { kind: kindOf(error), at: placeOf(error), route: context.routePath, type: context.routeType },
    }).catch(failed);
    keepAlive(sending);
    await sending;
  } catch (failure) {
    failed(failure);
  }
};
