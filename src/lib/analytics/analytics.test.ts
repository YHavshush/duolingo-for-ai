import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levels } from "@/content/levels";
import { cleanEvent } from "./events";
import { sendToPostHog } from "./posthog";
import { currentVisitor, KEEP_DAYS } from "./visitor";

const secret = "Jan de Vries is ziek, jan@bedrijf.nl";

describe("cleanEvent", () => {
  it("lets every question of every level through", () => {
    for (const level of levels) {
      for (const slot of level.puzzles) {
        for (const persona of ["kantoor", "student"] as const) {
          const props = { level: level.id, puzzle: slot.id, type: slot[persona].type, ok: true, first_try: false };
          expect(cleanEvent("question_answered", props)).toEqual({ event: "question_answered", props });
        }
      }
    }
  });

  it("lets the start answers through one at a time", () => {
    expect(cleanEvent("start_answered", { step: 1, persona: "kantoor" })).not.toBeNull();
    expect(cleanEvent("start_answered", { step: 2, focus: "vragen" })).not.toBeNull();
    expect(cleanEvent("start_answered", { step: 3, goal: 10 })).not.toBeNull();
  });

  it("stops typed text in any property", () => {
    const good = { level: "0.1", ai: true, found: 1, total: 3 };
    expect(cleanEvent("prompt_checked", good)).not.toBeNull();
    for (const name of Object.keys(good)) expect(cleanEvent("prompt_checked", { ...good, [name]: secret })).toBeNull();
    expect(cleanEvent("prompt_checked", { ...good, prompt: secret })).toBeNull();
    expect(cleanEvent("signup_failed", { reason: secret })).toBeNull();
    const puzzle = levels[0].puzzles[0];
    const question = { level: "0.1", puzzle: puzzle.id, type: puzzle.kantoor.type, ok: true, first_try: true };
    expect(cleanEvent("question_answered", question)).not.toBeNull();
    expect(cleanEvent("question_answered", { ...question, type: secret })).toBeNull();
    expect(cleanEvent("question_answered", { ...question, puzzle: secret })).toBeNull();
  });

  it("stops unknown events and missing or malformed properties", () => {
    expect(cleanEvent("anything", {})).toBeNull();
    expect(cleanEvent("toString", {})).toBeNull();
    expect(cleanEvent("lesson_started", { level: "0.1" })).toBeNull();
    for (const props of [null, undefined, "x", []]) expect(cleanEvent("start_viewed", props)).toBeNull();
  });
});

describe("currentVisitor", () => {
  const today = "2026-12-24";
  const stored = (since: string) => JSON.stringify({ id: "old", since, last: since });

  it("keeps the number until it is too old", () => {
    expect(currentVisitor(stored("2026-12-01"), () => "new", today).id).toBe("old");
    const day = (ago: number) => new Date(Date.parse(`${today}T12:00:00Z`) - ago * 86_400_000).toISOString().slice(0, 10);
    expect(currentVisitor(stored(day(KEEP_DAYS - 1)), () => "new", today).id).toBe("old");
    expect(currentVisitor(stored(day(KEEP_DAYS)), () => "new", today)).toEqual({ id: "new", since: today, last: null });
  });

  it("starts again when nothing usable is stored", () => {
    for (const raw of [null, "{oops", "5", "{}"]) expect(currentVisitor(raw, () => "new", today).id).toBe("new");
  });
});

describe("sendToPostHog", () => {
  const answer = (result: string) =>
    vi.fn(async (_url: string, init: RequestInit) => {
      const { batch } = JSON.parse(String(init.body)) as { batch: { uuid: string }[] };
      return Response.json({ results: { [batch[0].uuid]: { result } } });
    });
  const event = { event: "start_viewed", distinctId: "visitor", props: {} };
  afterEach(() => vi.unstubAllGlobals());

  it("sends to the EU without a person profile or location", async () => {
    const fetch = answer("ok");
    vi.stubGlobal("fetch", fetch);
    await sendToPostHog("phc_x", event);
    const [url, init] = fetch.mock.calls[0];
    expect(new URL(url).host).toBe("eu.i.posthog.com");
    const sent = (JSON.parse(String(init.body)) as { batch: Record<string, unknown>[] }).batch[0];
    expect(sent).toMatchObject({
      distinct_id: "visitor",
      options: { process_person_profile: false },
      properties: { environment: "local", $geoip_disable: true },
    });
  });

  it("reports an event that PostHog dropped", async () => {
    vi.stubGlobal("fetch", answer("drop"));
    await expect(sendToPostHog("phc_x", event)).rejects.toThrow("drop");
  });
});

describe("track", () => {
  const store = new Map<string, string>();
  let fetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    store.clear();
    fetch = vi.fn(async () => new Response(null, { status: 204 }));
    vi.resetModules();
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("window", { dispatchEvent: () => true });
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_x");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
  const load = () => import("./index");

  it("does nothing and stores nothing without a key", async () => {
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "");
    const { track, trackDay } = await load();
    track("start_viewed", {});
    trackDay(false);
    expect(fetch).not.toHaveBeenCalled();
    expect(store.size).toBe(0);
  });

  it("respects the choice, and the browser's signal until there is one", async () => {
    const { track } = await load();
    const { writePrefs } = await import("@/lib/prefs");
    vi.stubGlobal("navigator", { globalPrivacyControl: true });
    track("start_viewed", {});
    writePrefs({ stats: true });
    track("start_viewed", {});
    expect(fetch).toHaveBeenCalledTimes(1);
    writePrefs({ stats: false });
    track("start_viewed", {});
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("counts a day once and keeps the same number", async () => {
    const { track, trackDay } = await load();
    trackDay(true);
    trackDay(true);
    track("start_viewed", {});
    const bodies = fetch.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string));
    expect(bodies.map((b) => b.event)).toEqual(["day_active", "start_viewed"]);
    expect(bodies[0].props).toEqual({ day: 0, signed_in: true });
    expect(bodies[0].id).toBe(bodies[1].id);
  });
});
