"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { levels } from "@/content/levels";
import type { Level, Persona, Puzzle } from "@/content/types";
import {
  accuracyPct,
  checkAnswer,
  dueCard,
  isComplete,
  isFinished,
  lessonXp,
  localDay,
  puzzleFor,
  recordAnswer,
  startRun,
  type Answer,
} from "@/lib/game";
import { GUEST_LEVEL_ID, isUnlocked, visibleStreak } from "@/lib/progress";
import { signal } from "@/lib/feedback";
import { readDevice, useDevice, useHydrated } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { CardView } from "./CardView";
import { Mascot } from "./Mascot";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { PuzzleView } from "./puzzles/PuzzleView";
import { ResultScreen, type Result } from "./ResultScreen";
import { Rich } from "./ui";
import { YourTurnScreen } from "./YourTurnScreen";

/** Keeps out visitors without an account and levels that are still locked. */
export function LessonPlayer({ level }: { level: Level }) {
  const hydrated = useHydrated();
  const account = useAccount();
  const device = useDevice();
  // Once started, a run is never interrupted (finishing changes what is unlocked).
  const [started, setStarted] = useState<Persona | null>(null);

  // Next keeps a left page alive (hidden). A finished run must not come back on the next visit.
  const finished = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!finished.current) return;
      finished.current = false;
      setStarted(null);
    },
    [],
  );

  if (started) return <Run level={level} persona={started} onFinished={() => (finished.current = true)} />;

  const isGuestLevel = level.id === GUEST_LEVEL_ID;
  // The account decides the persona and what is unlocked, so wait for it.
  const waiting =
    !hydrated || account.status === "loading" || (account.status === "user" && device.owner === null && !account.saveFailed);
  if (waiting) return <Gate title="Even laden…" />;
  if (account.status === "guest" && !isGuestLevel) {
    return (
      <Gate title="Maak eerst een account" text="Level 0.1 kun je zonder account proberen. Voor de rest heb je een account nodig.">
        <Link href="/aanmelden" className="btn">
          Account maken
        </Link>
        <Link href="/inloggen" className="textlink">
          Ik heb al een account
        </Link>
      </Gate>
    );
  }
  if (!isUnlocked(device.progress, level.id)) {
    return (
      <Gate title="Dit level is nog op slot" text="Doe eerst het level ervoor.">
        <Link href="/" className="btn">
          Naar het pad
        </Link>
      </Gate>
    );
  }
  return <Intro level={level} onStart={() => setStarted(device.persona)} />;
}

function Gate({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
      <Mascot pose={children ? "oops" : "idle"} className="mx-auto h-32 w-32" decorative />
      <h1 className="text-xl">{title}</h1>
      {text && <p>{text}</p>}
      {children}
    </main>
  );
}

function Intro({ level, onStart }: { level: Level; onStart: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-4 pb-6">
      <Link href="/" aria-label="Sluiten" className="grid h-12 w-12 place-items-center text-2xl text-ink-muted">
        ×
      </Link>
      <div className="flex flex-1 flex-col justify-center gap-5">
        <MascotSays
          pose={level.kind === "check" ? "proud" : "wave"}
          line={pickLine(mascotLines.intro, levels.findIndex((l) => l.id === level.id))}
          size="h-32 w-32"
        />
        <div className="card flex flex-col gap-2">
          <p className="eyebrow">{level.kind === "check" ? `Sectie ${level.section}` : `Level ${level.id}`}</p>
          <h1 className="text-2xl">{level.title}</h1>
          {level.learn && <p className="text-lg">Je leert {level.learn}</p>}
        </div>
      </div>
      <button type="button" className="btn" onClick={onStart}>
        Start
      </button>
    </main>
  );
}

function Run({ level, persona, onFinished }: { level: Level; persona: Persona; onFinished: () => void }) {
  const account = useAccount();
  const [run, setRun] = useState(() => startRun(level));
  const [seenCards, setSeenCards] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [turn, setTurn] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [checked, setChecked] = useState<{ ok: boolean } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [yourTurn, setYourTurn] = useState(false);

  if (yourTurn) return <YourTurnScreen level={level} persona={persona} />;
  if (result) return <ResultScreen level={level} result={result} onNext={() => setYourTurn(true)} />;

  const total = level.puzzles.length;
  const card = checked ? null : dueCard(level, seenCards, tried.length);
  const slot = level.puzzles.find((p) => p.id === run.queue[0]) ?? level.puzzles[0];
  const puzzle = puzzleFor(slot, persona);
  const done = total - run.queue.length + (checked?.ok ? 1 : 0);
  const percent = Math.round((done / total) * 100);

  function check() {
    if (!answer) return;
    const ok = checkAnswer(puzzle, answer);
    setChecked({ ok });
    if (!tried.includes(slot.id)) setTried([...tried, slot.id]);
    if (!ok && !missed.includes(slot.id)) setMissed([...missed, slot.id]);
    signal(ok ? "ok" : "wrong");
  }

  function next() {
    if (!checked) return;
    const after = recordAnswer(run, checked.ok);
    if (isFinished(after)) {
      const xp = lessonXp(after.correct, after.mistakes);
      const accuracy = accuracyPct(total, missed.length);
      onFinished();
      const previous = readDevice().progress;
      const before = visibleStreak(previous, localDay());
      const progress = account.finishLesson(level.id, { xp, accuracy });
      const streak = visibleStreak(progress, localDay());
      const skillXp = progress.completed[level.id].xp - (previous.completed[level.id]?.xp ?? 0);
      setResult({ xp, accuracy, streak, streakUp: streak > before, skillXp });
      signal("done");
      return;
    }
    setRun(after);
    setTurn(turn + 1);
    setAnswer(null);
    setChecked(null);
    window.scrollTo(0, 0);
  }

  const source = level.source?.[persona];

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 px-4 pt-3 pb-2">
        <Link href="/" aria-label="Sluiten" className="grid h-12 w-11 place-items-center text-2xl text-ink-muted">
          ×
        </Link>
        <div
          className="track"
          role="progressbar"
          aria-label="Voortgang"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <i style={{ width: `${Math.max(percent, 4)}%` }} />
        </div>
      </header>

      <section className="flex flex-1 flex-col gap-4 px-5 pt-2 pb-6">
        {source && (
          <details className="quote">
            <summary className="cursor-pointer py-2.5 font-extrabold">Materiaal bij dit level</summary>
            <Rich text={source} />
          </details>
        )}
        {card ? (
          <CardView card={card} persona={persona} />
        ) : (
          <div key={turn} className="flex flex-col gap-4">
            <h1 className="text-xl">
              <Rich text={puzzle.question} />
            </h1>
            {puzzle.context && <Rich text={puzzle.context} />}
            {puzzle.source && <Rich text={puzzle.source} className="quote" />}
            <PuzzleView
              puzzle={puzzle}
              answer={answer}
              checked={checked !== null}
              onAnswer={setAnswer}
              seed={seedOf(slot.id) + turn}
            />
          </div>
        )}
      </section>

      {card ? (
        <Footer>
          <button type="button" className="btn" onClick={() => setSeenCards(seenCards + 1)}>
            Verder
          </button>
        </Footer>
      ) : checked ? (
        <FeedbackSheet ok={checked.ok} why={whyOf(puzzle, answer)} turn={turn} onNext={next} />
      ) : (
        <Footer>
          <button type="button" className="btn" disabled={!isComplete(puzzle, answer)} onClick={check}>
            Controleer
          </button>
        </Footer>
      )}
    </main>
  );
}

function Footer({ children }: { children: React.ReactNode }) {
  return (
    <footer className="sticky bottom-0 bg-bg px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      {children}
    </footer>
  );
}

function FeedbackSheet({ ok, why, turn, onNext }: { ok: boolean; why: string; turn: number; onNext: () => void }) {
  // The robot joins a right answer now and then, and every wrong one.
  const cheer = ok && turn % 3 === 0;
  return (
    <footer className={`sheet sticky bottom-0 ${ok ? "sheet-ok" : "sheet-err"}`}>
      <div className="flex flex-col gap-1" role="status">
        {cheer && (
          <MascotSays as="h2" pose="cheer" line={`✓ ${pickLine(mascotLines.cheer, turn / 3)}`} size="h-16 w-16" />
        )}
        {ok && !cheer && <h2 className="text-xl">✓ {pickLine(mascotLines.praise, turn)}</h2>}
        {!ok && (
          <MascotSays as="h2" pose={turn % 2 ? "oops" : "think"} line={pickLine(mascotLines.wrong, turn)} size="h-20 w-20" />
        )}
        <p>
          <strong>Waarom:</strong> {why}
        </p>
        {!ok && <p className="text-sm font-extrabold">Deze vraag komt straks terug.</p>}
      </div>
      <button type="button" className={`btn ${ok ? "btn-ok" : "btn-err"}`} onClick={onNext}>
        Ga door
      </button>
    </footer>
  );
}

/** The one-line "waarom". True/false explains the first statement that was missed. */
function whyOf(puzzle: Puzzle, answer: Answer | null): string {
  if (puzzle.type !== "waar-of-niet-waar") return puzzle.why;
  const values = answer && "values" in answer ? answer.values : {};
  const wrong = puzzle.statements.find((s) => values[s.id] !== s.isTrue);
  return wrong ? `"${wrong.text}" is ${wrong.isTrue ? "waar" : "niet waar"}: ${wrong.why}` : "je had elke stelling goed.";
}

function seedOf(id: string): number {
  return [...id].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 100_000, 7);
}
