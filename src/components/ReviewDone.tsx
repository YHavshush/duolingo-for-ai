"use client";

import Link from "next/link";
import { useLayoutEffect } from "react";
import { MILESTONES, streakLine, type StreakChange } from "@/lib/moments";
import { Mascot } from "./Mascot";
import { Xp } from "./ResultScreen";
import { Confetti, Flame } from "./ui";

export type ReviewResult = { xp: number; missed: number; streak: number; change: StreakChange };

/** The end of a review, as festive as the end of a level. */
export function ReviewDone({ result }: { result: ReviewResult }) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const { xp, missed, streak, change } = result;
  const line = (change === "up" && MILESTONES[streak]) || (streakLine(change, streak) ?? `${streak} ${streak === 1 ? "dag" : "dagen"} op rij`);
  return (
    <main className="light-island party relative isolate flex min-h-dvh flex-col items-center gap-4 overflow-x-clip px-5 pt-8 text-center short:gap-2 short:pt-2">
      <Confetti />
      <div className="my-auto flex flex-col items-center gap-3 short:gap-1">
        <Mascot pose="cheer" className="bounce h-56 w-56 short:h-32 short:w-32" decorative />
        <Xp xp={xp} className="text-[3.75rem] leading-none short:text-3xl" />
        <h1 className="text-lg">Herhaling klaar!</h1>
        <p>
          {missed === 0
            ? "Alles in één keer goed. Deze vragen heb je onder de knie."
            : `${missed === 1 ? "Eén vraag komt" : `${missed} vragen komen`} morgen nog een keer terug.`}
        </p>
        <p className="party-pill rise delay-1">
          <Flame size={20} className="flame-flicker" />
          <span className={change === "same" ? undefined : "tick"}>{line}</span>
        </p>
      </div>
      <div className="w-full bg-bg pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] short:pt-2 short:pb-3">
        <Link href="/" className="btn">
          Naar het pad
        </Link>
      </div>
    </main>
  );
}
