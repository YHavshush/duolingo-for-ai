"use client";

import { StatsNotice } from "@/components/StatsNotice";
import { useHydrated } from "@/lib/store";

/** The notice reads the browser's own settings, so it renders only after the page has hydrated (null on the server). */
export function StatsHint() {
  const hydrated = useHydrated();
  return hydrated ? <StatsNotice /> : null;
}
