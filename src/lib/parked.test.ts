import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const DAY = "2026-12-25";

/** A fresh device with its own storage. */
async function load() {
  vi.resetModules();
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  });
  const parked = await import("./parked");
  const store = await import("./store");
  const found = await import("./scene/found");
  const { emptyDevice } = await import("./sync");
  return {
    ...parked,
    values,
    /** Practised and found something, signed in as anyone. */
    play(seconds: number, day = DAY) {
      store.writeDevice({ ...store.readDevice(), today: { day, seconds, goalShown: true } });
      found.addFound("taart", "nies");
      found.addFound("maandag", "ode");
    },
    /** What the provider does when somebody signs out. */
    signOut(userId: string) {
      parked.park(userId, DAY);
      store.writeDevice(emptyDevice);
      found.forgetFound();
    },
    seen: () => ({ today: store.readDevice().today, found: found.readFound() }),
  };
}

const nothing = { today: null, found: { taart: [], maandag: [] } };
const mine = { today: { day: DAY, seconds: 200, goalShown: true }, found: { taart: ["nies"], maandag: ["ode"] } };

describe("practice time and endings around signing out", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it("come back for the same account", async () => {
    const device = await load();
    device.play(200);
    device.signOut("a");
    // A guest on the emptied device sees none of it.
    expect(device.seen()).toEqual(nothing);
    device.unpark("a", DAY);
    expect(device.seen()).toEqual(mine);
  });

  it("never reach another account", async () => {
    const device = await load();
    device.play(200);
    device.signOut("a");
    device.unpark("b", DAY);
    expect(device.seen()).toEqual(nothing);
    device.signOut("b");
    device.unpark("a", DAY);
    expect(device.seen()).toEqual(mine);
  });

  it("add the practice done since, and are used once", async () => {
    const device = await load();
    device.play(200);
    device.signOut("a");
    device.play(60);
    device.unpark("a", DAY);
    device.unpark("a", DAY);
    expect(device.seen().today?.seconds).toBe(260);
  });

  it("add up when the account could not be read in between, and only once", async () => {
    const device = await load();
    device.play(200);
    device.signOut("a");
    // Signed in again, but the read failed: nothing was put back, and more was practised.
    device.play(60);
    device.signOut("a");
    device.signOut("a");
    device.unpark("a", DAY);
    expect(device.seen().today?.seconds).toBe(260);
    // Put back and signed out again: the same total, not doubled.
    device.signOut("a");
    device.unpark("a", DAY);
    expect(device.seen().today?.seconds).toBe(260);
  });

  it("survive a second sign-out event on an emptied device", async () => {
    const device = await load();
    device.play(200);
    device.signOut("a");
    device.signOut("a");
    device.unpark("a", DAY);
    expect(device.seen()).toEqual(mine);
  });

  it("leave yesterday's practice time behind", async () => {
    const device = await load();
    device.play(200);
    device.signOut("a");
    device.unpark("a", "2026-12-26");
    expect(device.seen()).toEqual({ today: null, found: mine.found });
  });

  it("are gone when the account is removed", async () => {
    const device = await load();
    device.play(200);
    device.signOut("a");
    device.dropParked("a");
    expect([...device.values.keys()].filter((key) => key.startsWith("parked:"))).toEqual([]);
    device.unpark("a", DAY);
    expect(device.seen()).toEqual(nothing);
  });
});
