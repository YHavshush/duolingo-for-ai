import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/coach/route";
import { POST as stats } from "@/app/api/stats/route";
import { allowRequest, LIMIT_PER_MINUTE } from "@/lib/coach/rateLimit";
import { onRequestError } from "@/instrumentation";

const later: (() => Promise<void>)[] = [];
vi.mock("next/server", () => ({ after: (task: () => Promise<void>) => void later.push(task) }));

const prompt = "Schrijf een mail aan Jan de Vries over de nieuwe werktijden.";
const good = JSON.stringify({
  summary: "Mooie start, Jan de Vries.",
  parts: ["taak", "lezer", "toon"].map((id) => ({ id, found: true })),
  warnings: [],
});
const model = vi.fn<() => Promise<Response>>();
let sent: { url: string; event: string; properties: Record<string, unknown> }[];
let raw: string[];

const answer = (content: string) =>
  Response.json({ result: { choices: [{ message: { content } }], usage: { prompt_tokens: 700, completion_tokens: 90 } } });

async function ask(ip: string) {
  const response = await POST(
    new Request("http://x/api/coach", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
      body: JSON.stringify({ levelId: "1.5", persona: "kantoor", prompt, aiConsent: true }),
    }),
  );
  await Promise.all(later.splice(0).map((task) => task()));
  return response;
}

beforeEach(() => {
  sent = [];
  raw = [];
  vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", "acc");
  vi.stubEnv("CLOUDFLARE_API_TOKEN", "token");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_x");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (!url.startsWith("https://eu.i.posthog.com")) return model();
    raw.push(String(init.body));
    const [event] = (JSON.parse(raw.at(-1)!) as { batch: ((typeof sent)[0] & { uuid: string })[] }).batch;
    sent.push({ ...event, url });
    return Response.json({ results: { [event.uuid]: { result: "ok" } } });
  });
});
afterEach(() => {
  model.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("measuring the AI feedback", () => {
  it("reports speed and tokens, never the prompt or the answer", async () => {
    model.mockResolvedValue(answer(good));
    expect((await ask("1.1.1.1")).status).toBe(200);
    expect(sent.map((e) => [e.event, new URL(e.url).pathname])).toEqual([
      ["$ai_generation", "/i/v1/ai/events"],
      ["coach_used", "/i/v1/analytics/events"],
    ]);
    expect(sent[0].properties).toMatchObject({ $ai_input_tokens: 700, $ai_output_tokens: 90, $ai_is_error: false, level: "1.5" });
    expect(sent[1].properties).toMatchObject({ coach: "model", reason: "ok" });
    expect(raw.join()).not.toMatch(/Jan|werktijden|Mooie/);
  });

  it.each([
    ["busy", () => Promise.resolve(new Response(null, { status: 429 }))],
    ["http_error", () => Promise.resolve(new Response(null, { status: 500 }))],
    ["timeout", () => Promise.reject(new DOMException("too slow", "TimeoutError"))],
    ["network", () => Promise.reject(new TypeError("fetch failed"))],
    ["bad_answer", () => Promise.resolve(answer("Hallo Jan de Vries {oeps"))],
  ])("reports %s, and that the simple coach took over", async (reason, reply) => {
    model.mockImplementation(reply);
    expect((await ask("2.2.2.2")).status).toBe(200);
    expect(sent[0].properties).toMatchObject({ $ai_is_error: true, $ai_error: reason });
    expect(sent[1].properties).toMatchObject({ coach: "simple", reason });
    expect(raw.join()).not.toContain("Jan");
  });

  it("reports the request limit", async () => {
    model.mockImplementation(async () => answer(good));
    for (let i = 0; i < LIMIT_PER_MINUTE; i++) await ask("3.3.3.3");
    sent = [];
    await ask("3.3.3.3");
    expect(sent.map((e) => [e.event, e.properties.reason])).toEqual([["coach_used", "limit"]]);
  });

  it("sends nothing without a key", async () => {
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "");
    model.mockResolvedValue(answer(good));
    expect((await ask("4.4.4.4")).status).toBe(200);
    expect(sent).toEqual([]);
  });
});

describe("a crash on the server", () => {
  it("reports the kind and the route, never the message, address, headers or cookies", async () => {
    const request = { path: "/wachtwoord?token_hash=geheim", method: "POST", headers: { cookie: "sb=geheim", "x-forwarded-for": "9.9.9.9" } };
    const context = { routerKind: "App Router", routePath: "/api/coach", routeType: "route", revalidateReason: undefined } as const;
    await onRequestError(new TypeError(prompt), request, context as unknown as Parameters<typeof onRequestError>[2]);
    expect(sent.map((e) => e.event)).toEqual(["server_crashed"]);
    expect(sent[0].properties).toMatchObject({ kind: "TypeError", route: "/api/coach", type: "route" });
    expect(raw.join()).not.toMatch(/Jan|werktijden|geheim|9\.9\.9\.9/);
  });

  it("asks Vercel to stay alive until the report is in, since Next does not wait after a broken page", async () => {
    const waitUntil = vi.fn<(task: Promise<unknown>) => void>();
    vi.stubGlobal(Symbol.for("@vercel/request-context"), { get: () => ({ waitUntil }) });
    let answered = () => {};
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      const [event] = (JSON.parse(String(init.body)) as { batch: { uuid: string }[] }).batch;
      return new Promise<Response>((resolve) => {
        answered = () => resolve(Response.json({ results: { [event.uuid]: { result: "ok" } } }));
      });
    });
    const context = { routePath: "/pad", routeType: "render" } as Parameters<typeof onRequestError>[2];
    // Not awaited, as Next does when a page breaks.
    void onRequestError(new TypeError("x"), {} as never, context);
    expect(waitUntil).toHaveBeenCalledTimes(1);
    let done = false;
    const kept = waitUntil.mock.calls[0][0].then(() => (done = true));
    await new Promise((resolve) => setTimeout(resolve));
    expect(done).toBe(false);
    answered();
    await kept;
    expect(done).toBe(true);
  });

  it("logs a report that does not arrive, also in what Vercel waits for", async () => {
    const waitUntil = vi.fn<(task: Promise<unknown>) => void>();
    vi.stubGlobal(Symbol.for("@vercel/request-context"), { get: () => ({ waitUntil }) });
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("fetch failed")));
    await onRequestError(new TypeError("x"), {} as never, {} as never);
    await expect(waitUntil.mock.calls[0][0]).resolves.toBeUndefined();
    expect(console.warn).toHaveBeenCalledWith("Stats failed (server_crashed):", "fetch failed");
  });

  it("never throws itself", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("fetch failed")));
    await expect(onRequestError(null, {} as never, {} as never)).resolves.toBeUndefined();
  });
});

describe("the limit on /api/stats", () => {
  const count = async (ip: string) => {
    const body = JSON.stringify({ id: "11111111-1111-4111-8111-111111111111", event: "start_viewed", props: {} });
    const response = await stats(new Request("http://x/api/stats", { method: "POST", headers: { "x-forwarded-for": ip }, body }));
    await Promise.all(later.splice(0).map((task) => task()));
    return response.status;
  };

  it("takes 300 a minute from one address, then answers 429 and sends nothing", async () => {
    for (let i = 0; i < 300; i++) expect(await count("5.5.5.5")).toBe(204);
    expect(await count("5.5.5.5")).toBe(429);
    expect(sent).toHaveLength(300);
    expect(await count("6.6.6.6")).toBe(204);
  });

  it("does not use up what one address may ask the coach", async () => {
    for (let i = 0; i < LIMIT_PER_MINUTE; i++) await count("7.7.7.7");
    for (let i = 0; i < LIMIT_PER_MINUTE; i++) expect(allowRequest("7.7.7.7")).toBe(true);
    expect(allowRequest("7.7.7.7")).toBe(false);
  });
});
