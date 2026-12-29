"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { useDevice, useHydrated } from "@/lib/store";
import { isNewVisitor, isUnread, startQuestions } from "@/lib/sync";
import { useAccount } from "./AccountProvider";
import { PathView } from "./PathView";
import { StartFlow } from "./StartFlow";

/** The landing page for a first visit, the path for everyone else. An account that skipped the start questions gets them once. */
export function HomeScreen({ landing }: { landing: ReactNode }) {
  const hydrated = useHydrated();
  const device = useDevice();
  const account = useAccount();
  // Saving the last answer must not swap in the path before the lesson has opened.
  const [leaving, setLeaving] = useState(false);
  useLayoutEffect(() => () => setLeaving(false), []);

  const isNew = isNewVisitor(device) && account.status !== "user";
  const read = account.saveFailed ? "failed" : account.synced ? "done" : "waiting";
  const questions = account.status === "user" ? startQuestions(device, read) : "no";
  // What this device remembers only exists in the browser; show nothing until we know.
  if (!hydrated || (isNew && account.status === "loading")) return <main className="min-h-dvh" />;
  if (account.status === "user" && !account.saveFailed && (isUnread(device) || questions === "wait")) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-5 text-center">
        <p role="status">Je voortgang ophalen…</p>
      </main>
    );
  }
  if (!isNew && questions !== "ask" && !leaving) return <PathView />;
  return <StartFlow landing={landing} signedIn={account.status === "user"} onLeave={() => setLeaving(true)} onDone={() => setLeaving(false)} />;
}
