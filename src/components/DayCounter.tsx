"use client";

import { useEffect } from "react";
import { followAccount, trackDay } from "@/lib/analytics";
import { usePrefs } from "@/lib/prefs";
import { useAccount } from "./AccountProvider";

/**
 * Keeps the number we measure with in step with the account, then counts a day of use on opening, and
 * again when an app that stayed open is picked up on a later day.
 */
export function DayCounter() {
  const { status, statsLink } = useAccount();
  const { stats } = usePrefs();
  useEffect(() => {
    if (status === "loading") return;
    followAccount(statsLink);
    const count = () => {
      if (document.visibilityState === "visible") trackDay(status === "user");
    };
    count();
    document.addEventListener("visibilitychange", count);
    return () => document.removeEventListener("visibilitychange", count);
  }, [status, statsLink, stats]);
  return null;
}
