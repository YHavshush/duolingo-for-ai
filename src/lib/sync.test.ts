import { describe, expect, it } from "vitest";
import { applyLessonResult, emptyProgress } from "./progress";
import { emptyDevice, fromRows, mergeAccount, toRows, type DeviceState } from "./sync";

const guestProgress = applyLessonResult(
  emptyProgress,
  "0.1",
  { xp: 60, accuracy: 100, finishedAt: "2026-12-21T12:00:00.000Z" },
  "2026-12-21",
);

describe("account sync", () => {
  it("moves guest progress into the account on signup", () => {
    const device: DeviceState = { ...emptyDevice, progress: guestProgress };
    const next = mergeAccount(device, "user-a", "student", emptyProgress);
    expect(next).toEqual({ owner: "user-a", persona: "student", progress: guestProgress });
  });
  it("never leaks one account's cached progress into another", () => {
    const device: DeviceState = { owner: "user-a", persona: "kantoor", progress: guestProgress };
    expect(mergeAccount(device, "user-b", "kantoor", emptyProgress).progress).toEqual(emptyProgress);
  });
  it("survives a round trip through the database rows, with string level ids", () => {
    const rows = toRows("user-a", guestProgress);
    expect(rows).toEqual([
      { user_id: "user-a", level_id: "0.1", completed_at: "2026-12-21T12:00:00.000Z", xp: 60, best_accuracy: 100 },
    ]);
    const stored = rows.map((r) => ({ ...r, completed_at: "2026-12-21T12:00:00+00:00" }));
    const profile = { persona: "kantoor" as const, xp: 60, streak: 1, last_day: "2026-12-21" };
    expect(fromRows(profile, stored)).toEqual(guestProgress);
  });
});
