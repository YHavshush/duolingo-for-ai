import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levels } from "@/content/levels";
import { kindOf, placeOf, screenOf } from "./crash";
import { cleanEvent } from "./events";
import { sendToPostHog } from "./posthog";
import { currentVisitor, KEEP_DAYS, readLink } from "./visitor";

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

describe("crash reports", () => {
  const host = "https://luktie.nl/_next/static/chunks";
  const chrome = (message: string) =>
    Object.assign(new TypeError(message), {
      stack: `TypeError: ${message}\n    at a (chrome-extension://x/y.js:1:1)\n    at b (${host}/0cz1d0mv5g_q7.js:2:345)\n    at c (${host}/other.js:1:1)`,
    });

  it("finds our own code in the stacks of Chrome, Safari and the server", () => {
    expect(placeOf(chrome("x is undefined"))).toBe("0cz1d0mv5g_q7.js:2:345");
    expect(placeOf({ stack: `b@${host}/0cz1d0mv5g_q7.js:2:345\nc@${host}/other.js:1:1`, message: "x" })).toBe("0cz1d0mv5g_q7.js:2:345");
    expect(placeOf({ stack: "Error: x\n    at f (/var/task/.next/server/chunks/ssr/[root]__a1._.js:9:8)", message: "x" })).toBe("[root]__a1._.js:9:8");
  });

  it("leaves Vercel's deployment out of the place", () => {
    expect(placeOf({ stack: `Error: x\n    at b (${host}/a1.js?dpl=dpl_9:2:345)`, message: "x" })).toBe("a1.js:2:345");
    expect(placeOf({ stack: `b@${host}/a1.js?dpl=dpl_9:2:345`, message: "x" })).toBe("a1.js:2:345");
  });

  it("has no place for errors outside our code", () => {
    expect(placeOf({ stack: "Error: x\n    at a (chrome-extension://x/y.js:1:1)", message: "x" })).toBeUndefined();
    for (const error of [null, undefined, secret, {}, { stack: 5 }]) expect(placeOf(error)).toBeUndefined();
  });

  it("never takes anything from the message, the name or the address", () => {
    expect(placeOf(chrome(`${secret} /chunks/jan.js:1:1`))).toBe("0cz1d0mv5g_q7.js:2:345");
    // The message was changed after the stack was made.
    expect(placeOf({ stack: "Error: zie /chunks/jan.js:1:1", message: "x" })).toBeUndefined();
    expect(kindOf(chrome(secret))).toBe("TypeError");
    expect(kindOf({ name: secret })).toBe("other");
    expect(kindOf(secret)).toBe("other");
    expect(screenOf(`/wachtwoord/${secret}`)).toEqual({ screen: "wachtwoord" });
    expect(screenOf(`/${secret}`)).toEqual({ screen: "other" });
    expect(screenOf(`/les/${secret}`)).toEqual({ screen: "les" });
    expect(screenOf("/les/1.2")).toEqual({ screen: "les", level: "1.2" });
    expect(screenOf("/")).toEqual({ screen: "start" });
  });

  it("passes the gate only with known values", () => {
    const good = { where: "screen", kind: "TypeError", at: "0cz1d0mv5g_q7.js:2:345", screen: "les", level: "1.2" };
    expect(cleanEvent("app_crashed", good)).not.toBeNull();
    expect(cleanEvent("app_crashed", { where: "app", kind: "other", screen: "start" })).not.toBeNull();
    for (const name of Object.keys(good)) expect(cleanEvent("app_crashed", { ...good, [name]: secret })).toBeNull();
    expect(cleanEvent("app_crashed", { ...good, message: secret })).toBeNull();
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

  it("keeps an account's number for as long as the yes lasts", () => {
    const linked = { id: "account", since: "2025-01-01", last: null, linked: true };
    expect(currentVisitor(JSON.stringify(linked), () => "new", today)).toEqual(linked);
  });

  it("reads a link from the account only when it is complete", () => {
    const link = { id: "0b0e7f5c-3c1e-4a49-8f3c-2f5b3f1d9a10", since: "2026-12-01", agreed: today };
    expect(readLink(link)).toEqual(link);
    expect(readLink({ ...link, email: secret })).toEqual(link);
    for (const bad of [null, undefined, "x", {}, { ...link, id: secret }, { ...link, since: 5 }, { ...link, agreed: undefined }])
      expect(readLink(bad)).toBeNull();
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

  it("counts an account with a yes as one person on two devices, until the yes is taken back", async () => {
    const bodies = () => fetch.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string));
    const phone = await load();
    phone.track("start_viewed", {});
    const link = phone.newLink()!;
    phone.followAccount(link);
    phone.track("login_done", {});

    store.clear();
    vi.resetModules();
    const laptop = await load();
    laptop.track("start_viewed", {});
    laptop.trackDay(false);
    laptop.followAccount(link);
    laptop.trackDay(true);
    laptop.trackDay(true);
    laptop.followAccount(null);
    laptop.track("start_viewed", {});

    const [first, linked, guest, guestDay, same, after] = bodies();
    expect([guestDay.event, same.event, after.event]).toEqual(["day_active", "day_active", "start_viewed"]);
    expect([first.id, linked.id, same.id]).toEqual([link.id, link.id, link.id]);
    expect([first.linked, linked.linked, guest.linked, same.linked, after.linked]).toEqual([false, true, false, true, false]);
    expect(new Set([link.id, guest.id, after.id]).size).toBe(3);
  });

  it("does not store an account's number while measuring is off", async () => {
    const { followAccount, newLink, chooseStats } = await load();
    const link = newLink();
    chooseStats(false);
    followAccount(link);
    expect(newLink()).toBeNull();
    expect(store.has("stats:v1")).toBe(false);
  });

  it("reports each crash once, a few per visit, and nothing after a no", async () => {
    vi.stubGlobal("window", { dispatchEvent: () => true, location: { pathname: "/les/1.2" } });
    const { reportCrash } = await import("./report");
    const { writePrefs } = await import("@/lib/prefs");
    const broken = (line: number) =>
      Object.assign(new Error(secret), { stack: `Error: ${secret}\n    at f (https://x/_next/static/chunks/a.js:${line}:1)` });
    reportCrash({ name: "Error", message: "x", stack: "Error: x\n    at a (chrome-extension://x/y.js:1:1)" }, "script");
    expect(fetch).not.toHaveBeenCalled();
    reportCrash(broken(1), "screen");
    reportCrash(broken(1), "script");
    expect(fetch).toHaveBeenCalledTimes(1);
    const body = String((fetch.mock.calls[0][1] as RequestInit).body);
    expect(JSON.parse(body)).toMatchObject({
      event: "app_crashed",
      props: { where: "screen", kind: "Error", at: "a.js:1:1", screen: "les", level: "1.2" },
    });
    expect(body).not.toMatch(/Jan|bedrijf/);
    writePrefs({ stats: false });
    reportCrash(broken(2), "screen");
    expect(fetch).toHaveBeenCalledTimes(1);
    writePrefs({ stats: true });
    for (let line = 3; line < 20; line++) reportCrash(broken(line), "screen");
    expect(fetch).toHaveBeenCalledTimes(4);
  });
});
