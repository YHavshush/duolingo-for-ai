import { describe, expect, it } from "vitest";
import { applyLessonResult, emptyProgress } from "./progress";
import {
  emptyDevice,
  fromRows,
  isNewVisitor,
  mergeAccount,
  missingSettings,
  startQuestions,
  toProfile,
  toRows,
  type DeviceState,
  type ProfileRow,
} from "./sync";

const guestProgress = applyLessonResult(
  emptyProgress,
  "0.1",
  { xp: 60, accuracy: 100, finishedAt: "2026-12-21T12:00:00.000Z" },
  "2026-12-21",
);

const profile: ProfileRow = {
  persona: "kantoor",
  xp: 0,
  streak: 0,
  last_day: null,
  experience: null,
  daily_goal: null,
  ai_consent: null,
};

describe("account sync", () => {
  it("moves guest progress into the account on signup", () => {
    const device: DeviceState = { ...emptyDevice, progress: guestProgress };
    const next = mergeAccount(device, "user-a", { ...profile, persona: "student" }, emptyProgress);
    expect(next).toEqual({ ...device, owner: "user-a", persona: "student", onboarded: true, progress: guestProgress });
  });
  it("keeps the learning goal on the device through a sync, but not across accounts", () => {
    const device: DeviceState = { ...emptyDevice, owner: "user-a", focus: "overzicht" };
    expect(mergeAccount(device, "user-a", profile, emptyProgress).focus).toBe("overzicht");
    expect(mergeAccount(device, "user-b", profile, emptyProgress).focus).toBeNull();
    expect(toProfile(device)).not.toHaveProperty("focus");
  });
  it("keeps missed questions on the device through a sync, but not across accounts", () => {
    const review = [{ id: "0.1-p1", due: "2026-12-25" }];
    const guest: DeviceState = { ...emptyDevice, review };
    expect(mergeAccount(guest, "user-a", profile, emptyProgress).review).toEqual(review);
    expect(mergeAccount({ ...guest, owner: "user-a" }, "user-b", profile, emptyProgress).review).toEqual([]);
  });
  it("never leaks one account's cached progress into another", () => {
    const device: DeviceState = { ...emptyDevice, owner: "user-a", goal: 15, consent: true, progress: guestProgress };
    const next = mergeAccount(device, "user-b", profile, emptyProgress);
    expect(next).toMatchObject({ progress: emptyProgress, goal: null, consent: null });
  });
  it("survives a round trip through the database rows, with string level ids", () => {
    const rows = toRows("user-a", guestProgress);
    expect(rows).toEqual([
      { user_id: "user-a", level_id: "0.1", completed_at: "2026-12-21T12:00:00.000Z", xp: 60, best_accuracy: 100 },
    ]);
    const stored = rows.map((r) => ({ ...r, completed_at: "2026-12-21T12:00:00+00:00" }));
    expect(fromRows({ ...profile, xp: 60, streak: 1, last_day: "2026-12-21" }, stored)).toEqual(guestProgress);
  });
});

describe("start questions and settings", () => {
  const answered: DeviceState = { ...emptyDevice, experience: "soms", goal: 10, onboarded: true };

  it("shows the start screen only before the questions and the first lesson", () => {
    expect(isNewVisitor(emptyDevice)).toBe(true);
    expect(isNewVisitor(answered)).toBe(false);
    // Progress saved before the questions existed.
    expect(isNewVisitor({ ...emptyDevice, progress: guestProgress })).toBe(false);
  });
  it("asks an account without a daily goal the start questions, once", () => {
    const fresh = mergeAccount(emptyDevice, "user-a", profile, emptyProgress);
    expect(startQuestions(fresh, "done")).toBe("ask");
    // Answered here, or in the account on another device: never again.
    expect(startQuestions({ ...fresh, goal: 10 }, "done")).toBe("no");
    expect(startQuestions(mergeAccount(emptyDevice, "user-a", { ...profile, daily_goal: 5 }, emptyProgress), "done")).toBe("no");
    // There is no account.
    expect(startQuestions(emptyDevice, "done")).toBe("no");
  });
  it("never asks from what this device cached, before or without reading the account", () => {
    const cached = mergeAccount(emptyDevice, "user-a", profile, emptyProgress);
    expect(startQuestions(cached, "waiting")).toBe("wait");
    expect(startQuestions(cached, "failed")).toBe("no");
  });
  it("never writes the start answers over a goal the account already has", () => {
    const stored = { ...profile, daily_goal: 5 as const };
    const next = mergeAccount({ ...emptyDevice, owner: "user-a", goal: 15 }, "user-a", stored, emptyProgress);
    expect(next.goal).toBe(5);
    expect(missingSettings(stored, { ...next, goal: 15 }).daily_goal).toBe(5);
  });
  it("carries the guest's answers into a new account", () => {
    const next = mergeAccount(answered, "user-a", profile, emptyProgress);
    expect(next).toMatchObject({ experience: "soms", goal: 10 });
  });
  it("prefers what the account already knows", () => {
    const next = mergeAccount(answered, "user-a", { ...profile, experience: "vaak", daily_goal: 5 }, emptyProgress);
    expect(next).toMatchObject({ experience: "vaak", goal: 5 });
  });
  it.each([
    [null, null, null],
    [null, true, true],
    [true, null, true],
    [false, true, false],
    [true, false, false],
  ])("merges consent %s on the device with %s in the account as %s", (local, stored, expected) => {
    const device = { ...emptyDevice, consent: local };
    expect(mergeAccount(device, "user-a", { ...profile, ai_consent: stored }, emptyProgress).consent).toBe(expected);
  });
  it("only fills in what the account does not know", () => {
    expect(missingSettings({ ...profile, daily_goal: 5 }, { ...answered, consent: true })).toEqual({
      experience: "soms",
      daily_goal: 5,
      ai_consent: true,
    });
  });
  it("leaves out columns the database does not have yet", () => {
    const old = { persona: "kantoor", xp: 0, streak: 0, last_day: null } as ProfileRow;
    expect(missingSettings(old, answered)).toEqual({});
    expect(mergeAccount({ ...emptyDevice }, "user-a", old, emptyProgress)).toMatchObject({ consent: null, goal: null });
  });
  it("maps changed settings to profile columns", () => {
    expect(toProfile({ goal: 15, consent: false })).toEqual({ daily_goal: 15, ai_consent: false });
  });
});
