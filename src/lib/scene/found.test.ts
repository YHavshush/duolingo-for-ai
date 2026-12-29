import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** A fresh copy of the module, with its own memory. */
async function load(storage: Partial<Storage>) {
  vi.resetModules();
  vi.stubGlobal("localStorage", storage);
  return import("./found");
}

function memory(initial: string | null = null) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_: string, next: string) => {
      value = next;
    },
    removeItem: () => {
      value = null;
    },
  };
}

const blocked = () => {
  throw new Error("blocked");
};

describe("discovered endings", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it("are remembered, once each", async () => {
    const storage = memory();
    const { addFound, readFound, FOUND_KEY } = await load(storage);
    expect(FOUND_KEY).toBe("scenes:v1");
    addFound("taart", "nies");
    addFound("taart", "nies");
    addFound("maandag", "ode");
    expect(readFound()).toEqual({ taart: ["nies"], maandag: ["ode"] });
    expect(JSON.parse(storage.getItem()!)).toEqual({ taart: ["nies"], maandag: ["ode"] });
  });

  it.each(["{not json", "null", "7", '"taart"', "[]", '{"taart":"goed","maandag":{}}'])(
    "start empty when storage holds %s",
    async (raw) => {
      const { addFound, readFound } = await load(memory(raw));
      expect(readFound()).toEqual({ taart: [], maandag: [] });
      addFound("taart", "goed");
      expect(readFound().taart).toEqual(["goed"]);
    },
  );

  it("are gone for the next person on this device", async () => {
    const storage = memory('{"taart":["goed"],"maandag":[]}');
    const { forgetFound, readFound } = await load(storage);
    expect(readFound().taart).toEqual(["goed"]);
    forgetFound();
    expect(storage.getItem()).toBeNull();
    expect(readFound()).toEqual({ taart: [], maandag: [] });
  });

  it("ignore unknown ids", async () => {
    const { addFound, readFound } = await load(memory('{"taart":["goed","hack",4,"goed"],"other":["x"]}'));
    expect(readFound()).toEqual({ taart: ["goed"], maandag: [] });
    addFound("taart", "ode");
    expect(readFound().taart).toEqual(["goed"]);
  });

  it("last for the visit when storage is blocked", async () => {
    const { addFound, readFound } = await load({ getItem: blocked, setItem: blocked });
    addFound("taart", "goed");
    expect(readFound().taart).toEqual(["goed"]);
  });

  it("last for the visit when storage is full", async () => {
    const { addFound, readFound } = await load({ getItem: () => null, setItem: blocked });
    addFound("maandag", "rol");
    addFound("maandag", "ode");
    expect(readFound().maandag).toEqual(["rol", "ode"]);
  });
});
