"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Level } from "@/content/types";
import { listedMoments, sectionDoneText, streakLine, type Moment, type StreakChange } from "@/lib/moments";
import type { Progress } from "@/lib/progress";
import { comebackLine } from "@/lib/text";
import { useAccount } from "./AccountProvider";
import { MomentList } from "./MomentList";
import { MoreBelow } from "./MoreBelow";
import { NextButton } from "./NextButton";
import { Mascot } from "./Mascot";
import { Chest } from "./PathArt";
import { ReminderOffer } from "./Reminder";
import { SkillBars } from "./SkillBars";
import { Confetti, Flame } from "./ui";

export type Result = {
  xp: number;
  accuracy: number;
  perfect: boolean;
  streak: number;
  change: StreakChange;
  /** Finished before: its card is not new. */
  replay: boolean;
  progress: Progress;
  moments: Moment[];
};

export function ResultScreen({ level, result, onNext }: { level: Level; result: Result; onNext: () => void }) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  // On a very low phone the cards stand further apart only while the whole screen still fits: else
  // the reminder offer goes further behind "Verder". Watched, because the offer comes in later.
  const cards = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = cards.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      delete el.dataset.tight;
      // The height of the layout, which the rising cards don't change.
      if ((el.closest("main")?.offsetHeight ?? 0) > window.innerHeight) el.dataset.tight = "";
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const account = useAccount();
  const check = level.kind === "check";
  const grew = result.change !== "same";
  // The list below may tell about the streak: then there is no pill, so it is said once.
  const told = result.moments.some((m) => m.id === "streak");
  const streak = streakLine(result.change, result.streak) ?? `${result.streak} ${result.streak === 1 ? "dag" : "dagen"} op rij`;
  const moments = listedMoments(result.moments, check);

  // A low score is no reward, and a perfect one is listed below.
  const score = result.accuracy >= 50 && !result.perfect;
  // Without any, no empty list: it would leave a gap.
  const pills = (!told || score) && (
    <ul className="flex flex-wrap justify-center gap-2" aria-label="Je score">
      {!told && (
        <li className="party-pill rise delay-1">
          {/* The flame is part of the text, so it stays beside the first word when the line wraps. */}
          <span className={`text-balance ${grew ? "tick" : ""}`}>
            <Flame size={20} className="flame-flicker mr-2 inline align-[-4px]" />
            {streak}
          </span>
        </li>
      )}
      {score && <li className="party-pill rise delay-2">{result.accuracy}% in één keer goed</li>}
    </ul>
  );

  const missed = comebackLine(result.accuracy, level.puzzles.length);
  // On a level, 4px on top evens the wider gap under it.
  const comeback = missed && <p className={`text-sm text-balance ${check ? "" : "mt-1"}`}>{missed}</p>;

  return (
    <main
      // A section finish holds more (chest and four skills), so it is tighter at every height. A level
      // is tighter on a phone with browser bars, so that the reminder offer is in view under it.
      className={`light-island party relative isolate flex min-h-dvh flex-col items-center overflow-x-clip px-5 text-center short:gap-2 short:pt-2 ${check ? "gap-3 pt-4" : "gap-4 pt-8 snug:pt-2"}`}
    >
      <Confetti />
      {check ? (
        <>
          <div className="chest-pop mt-auto h-20 w-24">
            <Chest state="done" />
          </div>
          <h1 className="text-xl">Sectie {level.section} klaar!</h1>
          <p>{sectionDoneText(level.section).replace(/^Sectie \d+ klaar! /, "")}</p>
          <Xp xp={result.xp} className="text-xl" />
        </>
      ) : (
        <div className="mt-auto flex flex-col items-center gap-3 snug:gap-1">
          <Mascot pose="cheer" className="bounce h-56 w-56 snug:h-20 snug:w-20" decorative />
          <Xp xp={result.xp} className="text-[3.75rem] leading-none snug:text-3xl" />
          <h1 className="text-lg text-balance">Level klaar: {level.title}</h1>
          {pills && <div className="mt-2 snug:mt-0">{pills}</div>}
          {comeback}
        </div>
      )}
      {check && pills}
      {check && comeback}
      {check && <MomentList moments={moments} />}
      {check && (
        <div className="w-full text-left">
          <SkillBars progress={result.progress} />
        </div>
      )}
      {/* One ending: "Je hebt alles gehaald" already says what comes next. */}
      {check && !moments.some((m) => m.id === "all-done") && (
        <p className="font-extrabold">{level.section === 0 ? "Hierna wacht Sectie 1." : "Sectie 2 komt eraan."}</p>
      )}
      {!check && (
        // The cards of a level, all as far apart as the ones in the list.
        <div
          ref={cards}
          className="group flex w-full flex-col items-center gap-5 empty:hidden short:mt-1.5 short:gap-4.5 short:data-tight:mt-0 short:data-tight:gap-2.5"
        >
          {/* Seen as 16px: each card's lower edge takes 4 of the gap. */}
          <MomentList moments={moments} gap="gap-5 short:gap-4.5 short:group-data-tight:gap-2.5" />
          {level.outro && <p className="card text-pretty">{level.outro}</p>}
          {/* Last, so that nothing above it moves when it appears. */}
          <ReminderOffer owner={account.status === "user" ? account.email : null} />
        </div>
      )}
      {/* Takes the free room at the end, so none of it comes between the score and the list. On a level it cancels its own gap. */}
      <div className={check ? "mb-auto" : "-mt-4 mb-auto short:-mt-2"} />
      {/* As wide as the screen: the shadow of a card passing under it would show beside a narrower bar. */}
      <div className="sticky bottom-0 w-[calc(100%+2.5rem)] bg-bg px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] short:pt-2 short:pb-3">
        <MoreBelow />
        <NextButton onClick={onNext}>Verder</NextButton>
      </div>
    </main>
  );
}

export function Xp({ xp, className }: { xp: number; className: string }) {
  return (
    <p className={`font-display font-bold ${className}`}>
      <span aria-hidden="true">
        +<CountUp to={xp} /> XP
      </span>
      <span className="sr-only">+{xp} XP</span>
    </p>
  );
}

/** Counts from 0 to `to` in under a second; at once when motion is reduced. */
function CountUp({ to }: { to: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let start: number | null = null;
    const step = (now: number) => {
      start ??= now;
      const t = still ? 1 : Math.min((now - start) / 900, 1);
      setValue(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to]);

  return value;
}
