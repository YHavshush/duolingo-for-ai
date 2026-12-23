"use client";

import Link from "next/link";
import { useState } from "react";
import type { Answer, Level, Puzzle } from "@/content/legacy/types";
import { checkAnswer, isComplete } from "@/lib/legacy-game";
import { lessonXp } from "@/lib/game";
import { useProgress } from "@/lib/use-progress";
import { visibleStreak } from "@/lib/progress";
import { localDay } from "@/lib/game";
import { Button } from "./ui";
import { PickBetterView } from "./puzzles/PickBetterView";
import { OrderView } from "./puzzles/OrderView";
import { FillView } from "./puzzles/FillView";
import { SpotFlawView } from "./puzzles/SpotFlawView";

const praise = ["Goed zo!", "Precies!", "Top!", "Helemaal goed!"];

export function LessonPlayer({ level }: { level: Level }) {
  const { finishLesson } = useProgress();
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [score, setScore] = useState({ correct: 0, mistakes: 0 });
  const [result, setResult] = useState<{ xp: number; streak: number } | null>(null);

  const step = level.steps[index];
  const progressPct = Math.round((index / level.steps.length) * 100);

  function next() {
    const last = index === level.steps.length - 1;
    if (last) {
      const xp = lessonXp(score.correct, score.mistakes);
      const p = finishLesson(level.id, xp);
      setResult({ xp, streak: visibleStreak(p, localDay()) });
      if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
      return;
    }
    setIndex(index + 1);
    setAnswer(null);
    setChecked(false);
    setCorrect(false);
  }

  function check(puzzle: Puzzle) {
    if (!answer) return;
    const ok = checkAnswer(puzzle, answer);
    setCorrect(ok);
    setChecked(true);
    setScore((s) => (ok ? { ...s, correct: s.correct + 1 } : { ...s, mistakes: s.mistakes + 1 }));
    if (navigator.vibrate) navigator.vibrate(ok ? 15 : [30, 50, 30]);
  }

  if (result) return <ResultScreen level={level} xp={result.xp} streak={result.streak} perfect={score.mistakes === 0} />;

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-4 px-5 pt-5 pb-3">
        <Link href="/" aria-label="Stoppen" className="text-2xl leading-none text-ink-2">
          ×
        </Link>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={progressPct}>
          <div className="h-full rounded-full bg-good transition-all duration-500" style={{ width: `${Math.max(progressPct, 4)}%` }} />
        </div>
      </header>

      <section className="flex-1 px-5 pb-6 pt-4">
        {step.kind === "info" ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm font-bold uppercase tracking-wider text-accent">Level {level.id}</p>
            <h1 className="font-display text-3xl font-black">{step.title}</h1>
            <p className="whitespace-pre-line text-lg leading-relaxed text-ink">{step.body}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <h1 className="font-display text-2xl font-extrabold">{step.question}</h1>
            {step.kind === "pick-better" && (
              <PickBetterView puzzle={step} answer={answer} checked={checked} onAnswer={setAnswer} />
            )}
            {step.kind === "order" && (
              <OrderView puzzle={step} answer={answer} checked={checked} correct={correct} onAnswer={setAnswer} seed={level.id * 31 + index} />
            )}
            {step.kind === "fill" && (
              <FillView puzzle={step} answer={answer} checked={checked} onAnswer={setAnswer} seed={level.id * 17 + index} />
            )}
            {step.kind === "spot-flaw" && (
              <SpotFlawView puzzle={step} answer={answer} checked={checked} onAnswer={setAnswer} />
            )}
          </div>
        )}
      </section>

      <footer
        className={`sticky bottom-0 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 ${checked ? (correct ? "bg-good-soft" : "bg-bad-soft") : "bg-bg"}`}
      >
        {checked && step.kind !== "info" && (
          <div className="mb-4" aria-live="polite">
            <p className={`font-display text-xl font-black ${correct ? "text-good" : "text-bad"}`}>
              {correct ? praise[index % praise.length] : "Net niet"}
            </p>
            <p className="mt-1 text-base text-ink">{step.why}</p>
          </div>
        )}
        {step.kind === "info" ? (
          <Button onClick={next}>Start</Button>
        ) : checked ? (
          <Button variant={correct ? "good" : "bad"} onClick={next}>
            Doorgaan
          </Button>
        ) : (
          <Button disabled={!isComplete(step, answer)} onClick={() => check(step)}>
            Controleer
          </Button>
        )}
      </footer>
    </main>
  );
}

function ResultScreen({ level, xp, streak, perfect }: { level: Level; xp: number; streak: number; perfect: boolean }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-between px-5 py-10 text-center">
      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <div className="text-7xl" aria-hidden>
          {perfect ? "🏆" : "🎉"}
        </div>
        <h1 className="font-display text-3xl font-black">Level {level.id} klaar!</h1>
        <div className="flex gap-3">
          <div className="rounded-2xl border-2 border-accent px-5 py-3">
            <p className="text-xs font-bold uppercase tracking-wider text-accent">XP</p>
            <p className="font-display text-2xl font-black">+{xp}</p>
          </div>
          <div className="rounded-2xl border-2 border-flame px-5 py-3">
            <p className="text-xs font-bold uppercase tracking-wider text-flame">Reeks</p>
            <p className="font-display text-2xl font-black">🔥 {streak}</p>
          </div>
        </div>
        {perfect && <p className="font-semibold text-good">Foutloos! +20 bonus XP</p>}
        {level.outro && <p className="max-w-sm rounded-2xl bg-surface p-4 text-left leading-relaxed shadow-sm">{level.outro}</p>}
      </div>
      <Link href="/" className="w-full">
        <Button>Verder</Button>
      </Link>
    </main>
  );
}
