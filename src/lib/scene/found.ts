"use client";

import { useSyncExternalStore } from "react";
import { ROUND_IDS, ROUNDS, type RoundId } from "./rounds";

/** The endings discovered on this device, per bonus round. */
export type Found = Record<RoundId, string[]>;

export const FOUND_KEY = "scenes:v1";
const nothing: Found = { taart: [], maandag: [] };

/** Set by a bonus round, so the path shows its bonus cards again afterwards and not the current level. */
export const bonusVisit = { open: false };

let cache: { raw: string | null; value: Found } = { raw: null, value: nothing };
const listeners = new Set<() => void>();

/** Anything that is not a known ending of a known round is left out. */
function parse(raw: string | null): Found {
  let stored: unknown = null;
  try {
    if (raw) stored = JSON.parse(raw);
  } catch {
    // Corrupt: start again.
  }
  const value: Found = { taart: [], maandag: [] };
  if (typeof stored !== "object" || stored === null) return value;
  for (const round of ROUND_IDS) {
    const list: unknown = (stored as Partial<Record<RoundId, unknown>>)[round];
    if (!Array.isArray(list)) continue;
    value[round] = ROUNDS[round].endings.map((e) => e.id).filter((id) => list.includes(id));
  }
  return value;
}

export function readFound(): Found {
  try {
    const raw = localStorage.getItem(FOUND_KEY);
    if (raw !== cache.raw) cache = { raw, value: parse(raw) };
  } catch {
    // Storage blocked: keep what is in memory.
  }
  return cache.value;
}

export function addFound(round: RoundId, id: string) {
  const before = readFound();
  if (before[round].includes(id) || !ROUNDS[round].endings.some((e) => e.id === id)) return;
  const value = { ...before, [round]: [...before[round], id] };
  const raw = JSON.stringify(value);
  try {
    localStorage.setItem(FOUND_KEY, raw);
    cache = { raw, value };
  } catch {
    // Blocked or full: remembered for this visit only.
    cache = { raw: cache.raw, value };
  }
  listeners.forEach((l) => l());
}

/** For the next person on this device: after signing out or deleting the account. */
export function forgetFound() {
  try {
    localStorage.removeItem(FOUND_KEY);
  } catch {
    // Storage blocked: nothing was stored.
  }
  cache = { raw: null, value: nothing };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useFound(): Found {
  return useSyncExternalStore(subscribe, readFound, () => nothing);
}
