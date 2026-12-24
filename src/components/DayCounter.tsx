"use client";

import { useEffect } from "react";
import { trackDay } from "@/lib/analytics";
import { useAccount } from "./AccountProvider";

/** Counts a day of use on opening, and again when an app that stayed open is picked up on a later day. */
export function DayCounter() {
  const { status } = useAccount();
  useEffect(() => {
    if (status === "loading") return;
    const count = () => {
      if (document.visibilityState === "visible") trackDay(status === "user");
    };
    count();
    document.addEventListener("visibilitychange", count);
    return () => document.removeEventListener("visibilitychange", count);
  }, [status]);
  return null;
}
