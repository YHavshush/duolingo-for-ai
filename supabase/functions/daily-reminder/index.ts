import { run } from "./run.ts";

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response> | Response): void;
};

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const secretKey = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default;
  const resendKey = Deno.env.get("RESEND_API_KEY");
  // Checked before claiming, so a missing key never marks a reminder as sent.
  if (!supabaseUrl || !secretKey || !resendKey) {
    console.error("Reminders not set up: a key is missing");
    return new Response(null, { status: 503 });
  }
  try {
    const { sent, failed } = await run({ supabaseUrl, secretKey, resendKey });
    console.log(`Reminders: ${sent} sent, ${failed} failed`);
    return new Response(null, { status: failed ? 502 : 204 });
  } catch (error) {
    console.error("Reminders failed:", (error as Error).message);
    return new Response(null, { status: 500 });
  }
});
