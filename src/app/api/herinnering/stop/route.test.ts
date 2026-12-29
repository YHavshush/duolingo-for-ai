import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

const token = "7b0c0c1e-0000-4000-8000-000000000001";
const post = (value: string) => POST(new Request(`https://app.test/api/herinnering/stop?token=${value}`, { method: "POST" }));

describe("stop route", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("stops the reminder of the token", async () => {
    const call = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", call);
    expect((await post(token)).status).toBe(204);
    expect(call).toHaveBeenCalledWith(
      "https://db.test/rest/v1/rpc/stop_reminder",
      expect.objectContaining({ body: JSON.stringify({ p_token: token }) }),
    );
  });

  it("refuses a broken token without a call, and reports a failure", async () => {
    const call = vi.fn(async () => new Response(null, { status: 500 }));
    vi.stubGlobal("fetch", call);
    expect((await post("abc")).status).toBe(400);
    expect(call).not.toHaveBeenCalled();
    expect((await post(token)).status).toBe(502);
  });

  it("only opens the page on GET", () => {
    const response = GET(new Request(`https://app.test/api/herinnering/stop?token=${token}`));
    expect(response.headers.get("location")).toBe(`https://app.test/herinnering?stop=${token}`);
  });
});
