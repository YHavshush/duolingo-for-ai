import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PracticeRow } from "./practiceSync";

const DAY = "2026-12-25";
const never = new AbortController().signal;

/** The profile row, shared by every device of one account, and what may go wrong with a write. */
function account(row: Partial<PracticeRow> = {}) {
  const state: {
    row: PracticeRow;
    reads: number;
    writes: number;
    next: ("lost" | "refused" | "offline" | "held")[];
    before?: () => void;
    /** A held write: `land` puts it in the row, `answer` lets the sender hear of it. */
    held?: { land: () => void; answer: () => void };
  } = {
    row: { practice_day: null, practice_seconds: null, found_endings: null, ...row },
    reads: 0,
    writes: 0,
    next: [],
  };
  const client = {
    from: () => ({
      select: () => ({
        eq: () => ({ abortSignal: () => ({ single: async () => (state.reads++, { data: { ...state.row }, error: null }) }) }),
      }),
      update: (patch: Partial<PracticeRow>) => {
        const filters: [keyof PracticeRow, unknown][] = [];
        const run = async () => {
          state.before?.();
          state.before = undefined;
          const trouble = state.next.shift();
          if (trouble === "offline") return { data: null, error: {}, status: 0 };
          if (trouble === "refused") return { data: null, error: {}, status: 400 };
          const apply = () => {
            const same = filters.every(([column, value]) => {
              const held = state.row[column];
              return (held !== null && typeof held === "object" ? JSON.stringify(held) : held) === value;
            });
            if (same) {
              Object.assign(state.row, patch);
              state.writes++;
            }
            return same;
          };
          let same = false;
          if (trouble === "held") await new Promise<void>((answer) => (state.held = { land: () => (same = apply()), answer }));
          else same = apply();
          return trouble === "lost" ? { data: null, error: {}, status: 0 } : { data: same ? [{}] : [], error: null, status: 200 };
        };
        const chain = {
          eq: (column: string, value: unknown) => (column !== "id" && filters.push([column as keyof PracticeRow, value]), chain),
          is: (column: keyof PracticeRow, value: null) => (filters.push([column, value]), chain),
          select: () => chain,
          abortSignal: run,
        };
        return chain;
      },
    }),
  };
  return { state, client: client as unknown as SupabaseClient };
}

/** A device with its own storage; `here` makes it the one the modules see. */
async function device() {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
  vi.resetModules();
  vi.stubGlobal("localStorage", storage);
  const sync = await import("./practiceSync");
  const store = await import("./store");
  const found = await import("./scene/found");
  const parked = await import("./parked");
  const { addPractice } = await import("./moments");
  const { emptyDevice } = await import("./sync");
  const here = () => vi.stubGlobal("localStorage", storage);
  return {
    ...sync,
    practise(seconds: number, day = DAY) {
      here();
      let today = store.readDevice().today;
      for (let left = seconds; left > 0; left -= 60) today = addPractice(today, day, Math.min(left, 60) * 1000);
      store.writeDevice({ ...store.readDevice(), today });
    },
    find: (id: string) => (here(), found.addFound("taart", id)),
    save(to: { client: SupabaseClient }, day = DAY) {
      here();
      return sync.savePractice(to.client, "a", () => true, never, day);
    },
    signOut() {
      here();
      parked.park("a", DAY);
      store.writeDevice(emptyDevice);
      found.forgetFound();
    },
    signIn: () => (here(), parked.unpark("a", DAY)),
    seconds: () => (here(), store.readDevice().today?.seconds),
    found: () => (here(), found.readFound().taart),
    inAccount: () => (here(), store.readDevice().inAccount),
  };
}

describe("practice time with the account", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it("adds up the minutes of two devices, however often they save", async () => {
    const db = account();
    const phone = await device();
    const laptop = await device();
    phone.practise(300);
    await phone.save(db);
    laptop.practise(300);
    await laptop.save(db);
    await laptop.save(db);
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(600);
    expect([phone.seconds(), laptop.seconds()]).toEqual([600, 600]);
    expect(db.state.writes).toBe(2);
  });

  it("moves what a guest practised into the account once", async () => {
    const db = account({ practice_day: DAY, practice_seconds: 100 });
    const phone = await device();
    phone.practise(50.5);
    await phone.save(db);
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(150);
    expect(phone.seconds()).toBe(150.5);
  });

  it("does not count twice when the answer to a write is lost", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    db.state.next = ["lost"];
    await phone.save(db);
    phone.practise(20);
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(120);
    expect(phone.seconds()).toBe(120);
  });

  it("sends a write that failed again", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    db.state.next = ["offline"];
    await phone.save(db);
    expect(phone.inAccount()).toBeNull();
    db.state.next = ["refused"];
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBeNull();
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(100);
    expect(phone.seconds()).toBe(100);
  });

  it("reads again when another device wrote in between", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    db.state.before = () => Object.assign(db.state.row, { practice_day: DAY, practice_seconds: 40 });
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(140);
    expect(phone.seconds()).toBe(140);
  });

  it("ignores an earlier day in the account and leaves a later one alone", async () => {
    const earlier = account({ practice_day: "2026-12-24", practice_seconds: 900 });
    const phone = await device();
    phone.practise(60);
    await phone.save(earlier);
    expect(earlier.state.row).toMatchObject({ practice_day: DAY, practice_seconds: 60 });
    const later = account({ practice_day: "2026-12-26", practice_seconds: 30 });
    phone.practise(60);
    await phone.save(later);
    expect(later.state.row).toMatchObject({ practice_day: "2026-12-26", practice_seconds: 30 });
    expect(phone.seconds()).toBe(120);
  });

  it("keeps the endings of both devices", async () => {
    const db = account();
    const phone = await device();
    const laptop = await device();
    phone.find("goed");
    await phone.save(db);
    laptop.find("nies");
    await laptop.save(db);
    await phone.save(db);
    expect(db.state.row.found_endings).toEqual({ taart: ["goed", "nies"], maandag: [] });
    expect(phone.found().sort()).toEqual(laptop.found().sort());
    expect(db.state.writes).toBe(2);
  });

  it("counts once across signing out and in again", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    await phone.save(db);
    // Practised since, and not stored when signing out.
    phone.practise(30);
    phone.signOut();
    phone.signIn();
    await phone.save(db);
    phone.signOut();
    phone.signIn();
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(130);
    expect(phone.seconds()).toBe(130);
  });

  it("remembers a write without an answer across signing out", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    db.state.next = ["lost"];
    await phone.save(db);
    phone.signOut();
    phone.signIn();
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(100);
    expect(phone.seconds()).toBe(100);
  });

  /** Starts a save and waits until its write is on the way. */
  async function underWay(db: ReturnType<typeof account>, from: Awaited<ReturnType<typeof device>>) {
    db.state.next = ["held"];
    const saving = from.save(db);
    await vi.waitFor(() => expect(db.state.held).toBeDefined());
    return { saving, ...db.state.held! };
  }

  it("counts once when the page is reloaded while a write is on the way", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    // The old page never hears back; its write arrives between the new page's read and write.
    const first = await underWay(db, phone);
    db.state.before = first.land;
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(100);
    expect(phone.seconds()).toBe(100);
  });

  it("sends what was on the way first, however much was practised since", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    const first = await underWay(db, phone);
    phone.practise(20);
    db.state.before = first.land;
    await phone.save(db);
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(120);
    expect(phone.seconds()).toBe(120);
  });

  it("counts once with two tabs saving at the same time", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    const first = await underWay(db, phone);
    // The other tab shares the storage; the first write lands under its hands.
    db.state.before = first.land;
    await phone.save(db);
    first.answer();
    await first.saving;
    expect(db.state.row.practice_seconds).toBe(100);
    expect(phone.seconds()).toBe(100);
  });

  it("counts once when another tab repeats a stalled write and loses the answer", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    const first = await underWay(db, phone);
    // The other tab shares the storage: its repeat lands, but it never hears so.
    db.state.next = ["lost"];
    await phone.save(db);
    // Only now does the first one arrive, and changes nothing.
    first.land();
    first.answer();
    await first.saving;
    expect(db.state.row.practice_seconds).toBe(100);
    expect(phone.seconds()).toBe(100);
  });

  it("does not count twice when another device wrote after an unanswered write", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    db.state.next = ["lost"];
    await phone.save(db);
    db.state.row.practice_seconds = 140;
    await phone.save(db);
    expect(db.state.row.practice_seconds).toBe(140);
    expect(phone.seconds()).toBe(140);
  });

  it("leaves the new day's time alone when a write crosses midnight", async () => {
    const db = account();
    const phone = await device();
    phone.practise(100);
    db.state.before = () => phone.practise(30, "2026-12-26");
    await phone.save(db);
    expect(phone.seconds()).toBe(30);
    // A save that began before midnight and reads after it.
    await phone.save(db);
    expect(phone.seconds()).toBe(30);
  });
});
