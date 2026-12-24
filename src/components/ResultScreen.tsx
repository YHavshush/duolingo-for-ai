"use client";

import posthog from "posthog-js";
import { useState } from "react";
import type { Level } from "@/content/types";
import { Mascot } from "./Mascot";
import { Confetti, Flame } from "./ui";

export type Result = { xp: number; accuracy: number; streak: number };

export function ResultScreen({ level, result, onNext }: { level: Level; result: Result; onNext: () => void }) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center gap-4 px-5 pt-8 pb-6 text-center">
      <Confetti />
      <Mascot pose="cheer" className="h-48 w-48" />
      <h1 className="text-2xl">{level.kind === "check" ? "Check gehaald!" : "Level klaar!"}</h1>
      <p>{level.title}</p>
      <p className="font-display text-3xl font-bold text-accent-ink">+{result.xp} XP</p>
      <div className="grid w-full grid-cols-2 gap-3">
        <div className="card flex flex-col items-center">
          <strong className="flex items-center gap-2 font-display text-lg font-semibold">
            <Flame size={28} className="flame-pop" />
            {result.streak} {result.streak === 1 ? "dag" : "dagen"}
          </strong>
          <small className="text-sm font-bold text-ink-muted">reeks</small>
        </div>
        <div className="card flex flex-col items-center">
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

  function remember(a: string, b: string | null) {
    // Both values are picked from fixed options, never typed.
    posthog.capture("assistant_selected", { assistant: a, via: b, $set: { assistant: a } });
    try {
      localStorage.setItem("assistant:v1", JSON.stringify({ assistant: a, via: b }));
    } catch {
      // Storage blocked: nothing to remember.
    }
  }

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
        remember(o, second);
      })}
      {first && (
        <>
          <h2 className="text-lg">{question.followUp.question}</h2>
          {options(question.followUp.options, second, (o) => {
            setSecond(o);
            remember(first, o);
          })}
        </>
      )}
    </section>
  );
}
