import { SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { after } from "next/server";

// PostHog Logs receives only what is passed to logToPostHog. The provider is deliberately
// not registered globally, and console output is not forwarded.
let provider: LoggerProvider | null = null;

function getProvider(): LoggerProvider | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
  // getPostHogClient() in posthog-server.ts already warns about missing configuration.
  if (!token || !host) return null;

  provider ??= new LoggerProvider({
    resource: resourceFromAttributes({
      "service.name": "duolingo-for-ai",
      "deployment.environment": process.env.VERCEL_ENV ?? process.env.NODE_ENV,
    }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeoutMillis: 2000,
        }),
      }),
    ],
  });
  return provider;
}

/**
 * Sends one log line to PostHog Logs, linked to the browser's person and session.
 * Call it only while handling a request. Never pass user-written text or request bodies.
 */
export function logToPostHog(
  request: Request,
  level: "info" | "warn" | "error",
  body: string,
  attributes: Record<string, string | number> = {},
): void {
  try {
    const active = getProvider();
    if (!active) return;

    const distinctId = request.headers.get("x-posthog-distinct-id");
    const sessionId = request.headers.get("x-posthog-session-id");
    active.getLogger("duolingo-for-ai").emit({
      body,
      severityNumber: SeverityNumber[level.toUpperCase() as "INFO" | "WARN" | "ERROR"],
      severityText: level.toUpperCase(),
      attributes: {
        ...attributes,
        ...(distinctId ? { posthogDistinctId: distinctId } : {}),
        ...(sessionId ? { sessionId } : {}),
      },
    });
    // Sent after the response, so log delivery never delays or fails the request.
    after(() => active.forceFlush().catch(() => {}));
  } catch {
    // Logging must never break the request.
  }
}
