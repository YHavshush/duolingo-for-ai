"use client";

import { useLayoutEffect, useState } from "react";
import { useDevice, useHydrated } from "@/lib/store";
import { isNewVisitor, isUnread } from "@/lib/sync";
import { useAccount } from "./AccountProvider";
import { PathView } from "./PathView";
import { StartFlow } from "./StartFlow";

/** The start screen for a first visit, the path for everyone else. */
export function HomeScreen() {
  const hydrated = useHydrated();
  const device = useDevice();
  const account = useAccount();
  // Saving the last answer must not swap in the path before the lesson has opened.
  const [leaving, setLeaving] = useState(false);
  useLayoutEffect(() => () => setLeaving(false), []);

  const isNew = isNewVisitor(device) && account.status !== "user";
  // What this device remembers only exists in the browser; show nothing until we know.
  if (!hydrated || (isNew && account.status === "loading")) return <main className="min-h-dvh" />;
  if (account.status === "user" && isUnread(device) && !account.saveFailed) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-5 text-center">
        <p role="status">Je voortgang ophalen…</p>
      </main>
    );
  }
  return isNew || leaving ? <StartFlow onLeave={() => setLeaving(true)} /> : <PathView />;
}
