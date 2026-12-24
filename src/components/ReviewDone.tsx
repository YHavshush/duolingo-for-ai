"use client";

import Link from "next/link";
import { useLayoutEffect } from "react";
import { MILESTONES, streakLine, type StreakChange } from "@/lib/moments";
import { MascotSays } from "./MascotSays";
import { mascotLines, pickLine } from "./mascotLines";
import { Confetti, Flame } from "./ui";

export type ReviewResult = { xp: number; missed: number; streak: number; change: StreakChange };

export function ReviewDone({ result }: { result: ReviewResult }) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const { xp, missed, streak, change } = result;
  const line = (change === "up" && MILESTONES[streak]) || (streakLine(change, streak) ?? pickLine(missed ? mascotLines.result : mascotLines.perfect, xp + streak));
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center gap-4 overflow-x-clip px-5 pb-6 text-center">
      <Confetti />
      <div className="my-auto flex w-full flex-col items-center gap-4">
        <div className="halo bounce">
          <MascotSays layout="column" pose={missed ? "cheer" : "proud"} line={line} size="h-36 w-36 short:h-20 short:w-20" />
        </div>
        <h1 className="text-2xl">Herhaling klaar!</h1>
        <p className="font-display text-3xl font-bold text-accent-ink">+{xp} XP</p>
        <p className="card flex w-full items-center justify-center gap-2 font-extrabold">
          <Flame size={28} className="flame-flicker" />
          Reeks: {streak} {streak === 1 ? "dag" : "dagen"}
        </p>
        <p className="card w-full">
          {missed === 0
            ? "Alles in één keer goed. Deze vragen komen niet meer terug."
            : `${missed === 1 ? "Eén vraag komt" : `${missed} vragen komen`} morgen nog een keer terug.`}
        </p>
      </div>
      <Link href="/" className="btn">
        Naar het pad
      </Link>
    </main>
  );
}
