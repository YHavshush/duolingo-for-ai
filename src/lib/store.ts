"use client";

import { useSyncExternalStore } from "react";
import { emptyDevice, type DeviceState } from "./sync";

/** Device cache of progress. The account (when signed in) is synced on top of it. */
const KEY = "progress:v2";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: DeviceState } = { raw: null, value: emptyDevice };

export function readDevice(): DeviceState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.value; // Storage blocked: keep what is in memory.
  }
  if (raw !== cache.raw) {
    let value = emptyDevice;
    try {
      if (raw) value = { ...emptyDevice, ...(JSON.parse(raw) as DeviceState) };
    } catch {
      value = emptyDevice;
    }
    cache = { raw, value };
  }
  return cache.value;
}

export function writeDevice(state: DeviceState) {
  const raw = JSON.stringify(state);
  cache = { raw, value: state };
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // Private mode or full storage: progress then lasts for this visit only.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useDevice(): DeviceState {
  return useSyncExternalStore(subscribe, readDevice, () => emptyDevice);
}

const never = () => () => {};

/** False while prerendering and hydrating, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(never, () => true, () => false);
}
