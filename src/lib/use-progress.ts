"use client";

import { useCallback, useSyncExternalStore } from "react";
import { applyLessonResult, emptyProgress, type Progress } from "./progress";
import { localDay } from "./game";

const KEY = "progress:v1";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Progress } = { raw: null, value: emptyProgress };

function read(): Progress {
  const raw = localStorage.getItem(KEY);
  if (raw !== cache.raw) {
    let value = emptyProgress;
    try {
      if (raw) value = { ...emptyProgress, ...(JSON.parse(raw) as Progress) };
    } catch {
      value = emptyProgress;
    }
    cache = { raw, value };
  }
  return cache.value;
}

export function writeProgress(p: Progress) {
  localStorage.setItem(KEY, JSON.stringify(p));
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

/** Progress kept on this device. Account sync builds on top of this. */
export function useProgress() {
  const progress = useSyncExternalStore(subscribe, read, () => emptyProgress);
  const finishLesson = useCallback((levelId: number, xp: number) => {
    const next = applyLessonResult(read(), levelId, xp, localDay());
    writeProgress(next);
    return next;
  }, []);
  return { progress, finishLesson };
}
