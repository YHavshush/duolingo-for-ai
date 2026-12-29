import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { brand } from "@/config/brand";
import { APP_NAME, firstName, reminderMail, type Reminder } from "./mail.ts";
import { run } from "./run.ts";

const row: Reminder = {
  user_id: "u1",
  email: "sanne@example.com",
  name: "Sanne de Vries",
  streak: 4,
  stop_token: "7b0c0c1e-0000-4000-8000-000000000001",
  is_last: false,
};

describe("reminder mail", () => {
  it("uses the app's name, in the password mail too", () => {
    expect(APP_NAME).toBe(brand.name);
    expect(readFileSync("supabase/templates/recovery.html", "utf8")).toContain(`>${brand.name}<`);
  });

  it("greets by first name, names the streak and offers a way to stop", () => {
    const mail = reminderMail(row);
    expect(mail.text).toContain("Hoi Sanne,");
    expect(mail.text).toContain("4 dagen op rij");
    expect(mail.text).toContain(`/herinnering?stop=${row.stop_token}`);
    expect(mail.html).toContain(`/herinnering?stop=${row.stop_token}`);
    expect(mail.headers["List-Unsubscribe"]).toContain(`token=${row.stop_token}`);
    expect(mail.text).not.toContain("laatste");
  });

  it("does not mention a streak that is broken, and says when it is the last one", () => {
    const mail = reminderMail({ ...row, streak: 0, is_last: true });
    expect(mail.text).not.toContain("op rij");
    expect(mail.text).toContain("voorlopig de laatste herinnering");
    expect(mail.html).toContain("voorlopig de laatste herinnering");
  });

  it("drops a name that is not a name", () => {
    expect(firstName("<b>Win</b>")).toBeNull();
    expect(firstName("www.spam.example gratis")).toBeNull();
    expect(firstName("  ")).toBeNull();
    expect(firstName(null)).toBeNull();
    expect(firstName("Zoë-Anne")).toBe("Zoë-Anne");
  });
});

describe("run", () => {
  const config = { supabaseUrl: "https://db.test", secretKey: "s", resendKey: "r" };
  const fake = (due: Reminder[], resendStatus: number) =>
    vi.fn(async (url: string | URL | Request) => {
      const address = String(url);
      if (address.endsWith("claim_reminders")) return Response.json(due);
      if (address.endsWith("release_reminders")) return new Response(null, { status: 204 });
      return Response.json({}, { status: resendStatus });
    });
  const urls = (call: ReturnType<typeof fake>) => call.mock.calls.map(([url]) => String(url));

  it("sends one batch for everyone who is due", async () => {
    const call = fake([row, { ...row, user_id: "u2" }], 200);
    expect(await run(config, call as typeof fetch)).toEqual({ sent: 2, failed: 0 });
    expect(urls(call)).toEqual(["https://db.test/rest/v1/rpc/claim_reminders", "https://api.resend.com/emails/batch"]);
  });

  it("does not call the mail service when nobody is due", async () => {
    const call = fake([], 200);
    expect(await run(config, call as typeof fetch)).toEqual({ sent: 0, failed: 0 });
    expect(call).toHaveBeenCalledTimes(1);
  });

  it("releases the claim when the mail service refuses", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const call = fake([row], 429);
    expect(await run(config, call as typeof fetch)).toEqual({ sent: 0, failed: 1 });
    expect(urls(call).at(-1)).toBe("https://db.test/rest/v1/rpc/release_reminders");
  });

  it("sends one by one when one address refuses the batch, and releases only that one", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const released: string[] = [];
    const call = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      const body = String(init?.body);
      if (String(url).endsWith("claim_reminders")) {
        return Response.json([row, { ...row, user_id: "bad", email: "bad@x" }, { ...row, user_id: "u3" }]);
      }
      if (String(url).endsWith("release_reminders")) {
        released.push(...JSON.parse(body).p_users);
        return new Response(null, { status: 204 });
      }
      return Response.json({}, { status: body.includes("bad@x") ? 422 : 200 });
    });
    expect(await run(config, call as typeof fetch, async () => {})).toEqual({ sent: 2, failed: 1 });
    expect(released).toEqual(["bad"]);
  });

  it("keeps the claim when the mail service does not answer, so nobody is mailed twice", async () => {
    const call = vi.fn(async (url: string | URL | Request) => {
      if (String(url).endsWith("claim_reminders")) return Response.json([row]);
      throw new TypeError("network");
    });
    await expect(run(config, call as typeof fetch)).rejects.toThrow("network");
    expect(call).toHaveBeenCalledTimes(2);
  });
});
