"use client";

import { useSyncExternalStore } from "react";

/** Preferences of this device, not of the account: they survive signing out. */
export type Theme = "systeem" | "licht" | "donker";
export type Prefs = {
  theme: Theme;
  sound: boolean;
  /** May we measure how the app is used? Null until chosen (see statsOn). */
  stats: boolean | null;
};

export const PREFS_KEY = "prefs:v1";
const defaults: Prefs = { theme: "systeem", sound: true, stats: null };

let cache: { raw: string | null; value: Prefs } = { raw: null, value: defaults };
const listeners = new Set<() => void>();

export function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw !== cache.raw) cache = { raw, value: { ...defaults, ...(raw ? (JSON.parse(raw) as Partial<Prefs>) : {}) } };
  } catch {
    // Storage blocked or unreadable: keep what is in memory.
  }
  return cache.value;
}

export function writePrefs(patch: Partial<Prefs>) {
  const value = { ...readPrefs(), ...patch };
  const raw = JSON.stringify(value);
  cache = { raw, value };
  try {
    localStorage.setItem(PREFS_KEY, raw);
  } catch {
    // Then the choice lasts for this visit only.
  }
  listeners.forEach((l) => l());
  window.dispatchEvent(new Event("themechange"));
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribe, readPrefs, () => defaults);
}
