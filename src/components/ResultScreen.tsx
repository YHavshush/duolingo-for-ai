"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import type { Level } from "@/content/types";
import { listedMoments, sectionDoneText, streakLine, type Moment, type StreakChange } from "@/lib/moments";
import type { Progress } from "@/lib/progress";
import { LEVEL_SKILL, skillLabels, skillLevel, type Skill } from "@/lib/skills";
import { useAccount } from "./AccountProvider";
import { MomentList } from "./MomentList";
import { MoreBelow } from "./MoreBelow";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { Chest } from "./PathArt";
import { ReminderOffer } from "./Reminder";
import { SkillBars } from "./SkillBars";
import { Confetti, Flame } from "./ui";

export type Result = {
  xp: number;
  accuracy: number;
  questions: number;
  perfect: boolean;
  streak: number;
  change: StreakChange;
  /** Total XP of the level's skill before and after: equal on a replay that did not beat the best. */
  skillBefore: number;
  skillAfter: number;
  progress: Progress;
  moments: Moment[];
};

export function ResultScreen({ level, result, onNext }: { level: Level; result: Result; onNext: () => void }) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const account = useAccount();
  const check = level.kind === "check";
  const grew = result.change !== "same";
  const line =
    streakLine(result.change, result.streak) ??
    pickLine(result.perfect ? mascotLines.perfect : mascotLines.result, result.xp + result.streak);
  const moments = listedMoments(result.moments, check);

  return (
    <main
      // A section finish holds more (chest and four skills), so it is tighter at every height.
      className={`relative isolate flex min-h-dvh overflow-x-clip flex-col items-center px-5 text-center short:gap-2 short:pt-2 ${check ? "gap-3 pt-4" : "gap-4 pt-8"}`}
    >
      <Confetti />
      {check ? (
        <>
          <div className="halo chest-pop h-20 w-24">
            <Chest state="done" />
          </div>
          <h1 className="text-xl">Sectie {level.section} klaar!</h1>
          <p>{sectionDoneText(level.section).replace(/^Sectie \d+ klaar! /, "")}</p>
          <MascotSays pose="proud" line={line} size="h-14 w-14" />
        </>
      ) : (
        <>
          <div className="halo bounce">
            <MascotSays
              layout="column"
              pose={result.perfect ? "proud" : result.change === "restart" ? "wave" : "cheer"}
              line={line}
              size="h-36 w-36 short:h-20 short:w-20"
            />
          </div>
          <h1 className="text-2xl short:text-xl">Level klaar!</h1>
          <p>{level.title}</p>
        </>
      )}
      <p className={`font-display font-bold text-accent-ink short:text-xl ${check ? "text-xl" : "text-3xl"}`}>
        <span aria-hidden="true">
          +<CountUp to={result.xp} /> XP
        </span>
        <span className="sr-only">+{result.xp} XP</span>
      </p>
      <div className="grid w-full grid-cols-2 gap-3">
        <div className="card rise delay-1 relative flex flex-col items-center short:!py-1.5">
          {grew && (
            <span className="plus-one" aria-label="1 dag erbij">
              +1
            </span>
          )}
          <strong className="flex items-center gap-2 font-display text-lg font-semibold">
            <Flame size={28} className="flame-flicker" />
            <span className={grew ? "tick" : undefined}>
              {result.streak} {result.streak === 1 ? "dag" : "dagen"}
            </span>
          </strong>
          <small className="text-sm font-bold text-ink-muted">reeks</small>
        </div>
        <div className="card rise delay-2 flex flex-col items-center short:!py-1.5">
          {/* A low score after a hard lesson is no reward: show what was achieved instead. */}
          <strong className="font-display text-lg font-semibold">
            {result.accuracy < 50 ? `${result.questions} vragen` : `${result.accuracy}%`}
          </strong>
          <small className="text-sm font-bold text-ink-muted">
            {result.accuracy < 50 ? "uiteindelijk goed" : "in één keer goed"}
          </small>
        </div>
      </div>
      <MomentList moments={moments} />
      {check ? (
        <div className="w-full text-left">
          <SkillBars progress={result.progress} focus={null} compact />
        </div>
      ) : (
        <SkillGain skill={LEVEL_SKILL[level.id]} before={result.skillBefore} after={result.skillAfter} />
      )}
      {/* One ending: "Je hebt alles gehaald" already says what comes next. */}
      {check && !moments.some((m) => m.id === "all-done") && (
        <p className="font-extrabold">{level.section === 0 ? "Op naar Sectie 1." : "Sectie 2 komt eraan."}</p>
      )}
      {!check && level.outro && <p className="card">{level.outro}</p>}
      {/* Last, so that nothing above it moves when it appears. */}
      {!check && <ReminderOffer owner={account.status === "user" ? account.email : null} />}
      <div className="flex-1" />
      <div className="sticky bottom-0 w-full bg-bg pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] short:pt-2 short:pb-3">
        <MoreBelow />
        <button type="button" className="btn" onClick={onNext}>
          Verder
        </button>
      </div>
    </main>
  );
}

/** The level's skill, with the bar filling from where it was to where it is now. */
function SkillGain({ skill, before, after }: { skill: Skill; before: number; after: number }) {
  const now = skillLevel(after);
  const old = skillLevel(before);
  // On a level-up the bar fills to the top: an empty bar for the new level would read as a reset.
  const up = now.level > old.level;
  const target = up ? 100 : now.pct;
  const [pct, setPct] = useState(old.pct);
  useEffect(() => {
    const timer = setTimeout(() => setPct(target), 600);
    return () => clearTimeout(timer);
  }, [target]);

  return (
    <div className="card flex w-full flex-col gap-2 text-left short:!py-2 short:gap-1">
      <p className="flex justify-between gap-2 text-sm font-extrabold">
        <span>{skillLabels[skill]}</span>
        <span className="text-ink-muted">
          {up
            ? `Niveau ${now.level} gehaald`
            : now.next === null
              ? "Hoogste niveau"
              : `${after - now.from}/${now.next - now.from} XP naar niveau ${now.level + 1}`}
        </span>
      </p>
      <div className="flex" aria-hidden="true">
        <div className="track">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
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
