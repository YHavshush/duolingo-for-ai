"use client";

import { useEffect, useState } from "react";
import type { Level } from "@/content/types";
import { rememberAssistant } from "@/lib/assistant";
import { LEVEL_SKILL, skillLabels } from "@/lib/skills";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { Confetti, Flame } from "./ui";

export type Result = {
  xp: number;
  accuracy: number;
  streak: number;
  streakUp: boolean;
  /** XP this run added to the level's skill: 0 on a replay that did not beat the best. */
  skillXp: number;
};

export function ResultScreen({ level, result, onNext }: { level: Level; result: Result; onNext: () => void }) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center gap-4 px-5 pt-8 pb-6 text-center">
      <Confetti />
      <div className="halo bounce">
        <MascotSays
          layout="column"
          pose={result.accuracy === 100 ? "proud" : "cheer"}
          line={pickLine(
            result.streakUp ? mascotLines.streakUp : result.accuracy === 100 ? mascotLines.perfect : mascotLines.result,
            result.xp + result.streak,
          )}
          size="h-40 w-40"
        />
      </div>
      <h1 className="text-2xl">{level.kind === "check" ? "Check gehaald!" : "Level klaar!"}</h1>
      <p>{level.title}</p>
      <p className="font-display text-3xl font-bold text-accent-ink">
        <span aria-hidden="true">+<CountUp to={result.xp} /> XP</span>
        <span className="sr-only">+{result.xp} XP</span>
      </p>
      {result.skillXp > 0 && (
        <p className="pill text-accent-ink">
          +{result.skillXp} XP {skillLabels[LEVEL_SKILL[level.id]]}
        </p>
      )}
      <div className="grid w-full grid-cols-2 gap-3">
        <div className="card rise delay-1 relative flex flex-col items-center">
          {result.streakUp && (
            <span className="plus-one" aria-label="1 dag erbij">
              +1
            </span>
          )}
          <strong className="flex items-center gap-2 font-display text-lg font-semibold">
            <Flame size={28} className="flame-flicker" />
            <span className={result.streakUp ? "tick" : undefined}>
              {result.streak} {result.streak === 1 ? "dag" : "dagen"}
            </span>
          </strong>
          <small className="text-sm font-bold text-ink-muted">reeks</small>
        </div>
        <div className="card rise delay-2 flex flex-col items-center">
          <strong className="font-display text-lg font-semibold">{result.accuracy}%</strong>
          <small className="text-sm font-bold text-ink-muted">in één keer goed</small>
        </div>
      </div>
      {level.outro && <p className="card">{level.outro}</p>}
      {level.appQuestion && <AppQuestionCard question={level.appQuestion} />}
      <div className="flex-1" />
      <button type="button" className="btn" onClick={onNext}>
        Ga door
      </button>
    </main>
  );
}

/** Ungraded question (which assistant will you use); remembered on this device. */
function AppQuestionCard({ question }: { question: NonNullable<Level["appQuestion"]> }) {
  const [first, setFirst] = useState<string | null>(null);
  const [second, setSecond] = useState<string | null>(null);

  const options = (list: string[], chosen: string | null, pick: (o: string) => void) => (
    <div className="grid grid-cols-2 gap-3">
      {list.map((o) => (
        <button key={o} type="button" className="opt opt-small" aria-pressed={chosen === o} onClick={() => pick(o)}>
          {o}
        </button>
      ))}
    </div>
  );

  return (
    <section className="card flex w-full flex-col gap-3">
      <h2 className="text-lg">{question.question}</h2>
      {options(question.options, first, (o) => {
        setFirst(o);
        rememberAssistant(o, second);
      })}
      {first && (
        <>
          <h2 className="text-lg">{question.followUp.question}</h2>
          {options(question.followUp.options, second, (o) => {
            setSecond(o);
            rememberAssistant(first, o);
          })}
        </>
      )}
    </section>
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
