import { reminderMail, type Reminder } from "./mail.ts";

export type Config = { supabaseUrl: string; secretKey: string; resendKey: string };

/** Claims the reminders that are due, mails them, and releases the ones the mail service refuses. */
export async function run(
  config: Config,
  call: typeof fetch = fetch,
  // Stays under Resend's limit on requests per second.
  pause = () => new Promise<void>((done) => setTimeout(done, 600)),
): Promise<{ sent: number; failed: number }> {
  async function rpc(name: string, args: object) {
    const response = await call(`${config.supabaseUrl}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: { apikey: config.secretKey, "content-type": "application/json" },
      body: JSON.stringify(args),
    });
    if (!response.ok) throw new Error(`${name}: ${response.status}`);
    return response;
  }

  const due = (await (await rpc("claim_reminders", {})).json()) as Reminder[];
  if (due.length === 0) return { sent: 0, failed: 0 };

  async function send(path: string, body: object) {
    const response = await call(`https://api.resend.com/${path}`, {
      method: "POST",
      headers: { authorization: `Bearer ${config.resendKey}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    return response.status;
  }
  const ok = (status: number) => status >= 200 && status < 300;

  // No answer (a throw) means the mail may be on its way, so the claim stays: better a day
  // without a reminder than two on one day.
  let refused: Reminder[] = [];
  const status = await send("emails/batch", due.map(reminderMail));
  if (status === 400 || status === 422) {
    // One address it does not accept refuses the whole batch, so send them one by one.
    for (const reminder of due) {
      // No answer for one must not stop the rest; its claim stays, as above.
      const single = await send("emails", reminderMail(reminder)).catch(() => 200);
      if (!ok(single)) refused.push(reminder);
      await pause();
    }
  } else if (!ok(status)) {
    refused = due;
  }
  if (refused.length > 0) {
    // Only numbers: the request holds names and addresses.
    console.error(`Resend refused ${refused.length} of ${due.length} reminders (batch: ${status})`);
    await rpc("release_reminders", { p_users: refused.map((r) => r.user_id) });
  }
  return { sent: due.length - refused.length, failed: refused.length };
}
