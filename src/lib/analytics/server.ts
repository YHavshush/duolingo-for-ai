import { after } from "next/server";
import { sendToPostHog } from "./posthog";

/** Sends an event once the response is out, so nobody waits for it. Does nothing without a key. */
export function sendLater(event: string, distinctId: string, props: Record<string, unknown>) {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const failed = (error: Error) => console.warn(`Stats failed (${event}):`, error.message);
  try {
    after(() => sendToPostHog(key, { event, distinctId, props }).catch(failed));
  } catch (error) {
    // `after` only works while answering a request. Measuring must never cost somebody their feedback.
    failed(error as Error);
  }
}

/** Why the model gave nothing usable. Never the error's message: it can quote the learner or the model. */
export type AiProblem = "timeout" | "busy" | "http_error" | "bad_answer" | "network";

export class ModelHttpError extends Error {
  constructor(readonly status: number) {
    super(`Workers AI answered ${status}`);
  }
}

export function problemOf(error: unknown): AiProblem {
  if (error instanceof ModelHttpError) return error.status === 429 ? "busy" : "http_error";
  const name = (error as Error)?.name;
  if (name === "TimeoutError") return "timeout";
  // What fetch throws when there is no connection.
  if (error instanceof TypeError && error.message === "fetch failed") return "network";
  return "bad_answer";
}

/** Tokens the model reports, filled in as soon as they are known. */
export type Usage = { input?: number; output?: number };

/**
 * Times one use of the model and reports speed, tokens and errors to PostHog's AI view.
 * Leaves out the prompt and the answer, and gets a new random id each time: nothing leads to a person.
 */
export async function measureModel<T>(
  about: { model: string; task: "feedback" | "example"; level?: string },
  run: (usage: Usage) => Promise<T>,
): Promise<T> {
  const start = performance.now();
  const usage: Usage = {};
  let problem: AiProblem | undefined;
  try {
    return await run(usage);
  } catch (error) {
    problem = problemOf(error);
    throw error;
  } finally {
    const id = crypto.randomUUID();
    sendLater("$ai_generation", id, {
      $ai_trace_id: id,
      $ai_span_name: about.task,
      $ai_model: about.model,
      $ai_provider: "cloudflare",
      $ai_latency: Math.round(performance.now() - start) / 1000,
      $ai_input_tokens: usage.input,
      $ai_output_tokens: usage.output,
      $ai_is_error: problem !== undefined,
      $ai_error: problem,
      level: about.level,
    });
  }
}

/** Which coach answered somebody who said yes to AI feedback. "limit": too many requests from one address. */
export function countCoach(level: string, coach: "model" | "simple", reason: "ok" | "limit" | AiProblem) {
  sendLater("coach_used", crypto.randomUUID(), { level, coach, reason });
}
