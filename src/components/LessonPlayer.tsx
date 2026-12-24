"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { levels } from "@/content/levels";
import type { Level, Persona, Puzzle } from "@/content/types";
import { cardPages } from "@/lib/cards";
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
import { addPractice, practiceOn, resultMoments, streakChange } from "@/lib/moments";
import { GUEST_LEVEL_ID, isUnlocked, visibleStreak } from "@/lib/progress";
import { LEVEL_SKILL, skillXp } from "@/lib/skills";
import { signal } from "@/lib/feedback";
import { readDevice, useDevice, useHydrated, writeDevice } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { AppQuestionScreen } from "./AppQuestionScreen";
import { CardView } from "./CardView";
import { Mascot, type Pose } from "./Mascot";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { pathTitle } from "./pathTitles";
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
      <Gate
        pose="carry"
        title="Maak eerst een account"
        text="Level 0.1 kun je zonder account proberen. Voor de rest heb je een account nodig."
      >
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
      <Gate pose="wave" title="Dit level is nog op slot" text="Doe eerst het level ervoor.">
        <Link href="/" className="btn">
          Naar het pad
        </Link>
      </Gate>
    );
  }
  return <Intro level={level} persona={device.persona} onStart={() => setStarted(device.persona)} />;
}

function Gate({
  title,
  text,
  pose = "idle",
  children,
}: {
  title: string;
  text?: string;
  pose?: Pose;
  children?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
      <Mascot pose={pose} className="mx-auto h-32 w-32" decorative />
      <h1 className="text-xl">{title}</h1>
      {text && <p>{text}</p>}
      {children}
    </main>
  );
}

function Intro({ level, persona, onStart }: { level: Level; persona: Persona; onStart: () => void }) {
  const check = level.kind === "check";
  const count = level.puzzles.length;
  // Roughly half a minute per question, plus the cards.
  const minutes = Math.max(2, Math.round((count + level.cards.filter((c) => c.text[persona]).length) * 0.4));
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-4 pb-6">
      <Link href="/" aria-label="Sluiten" className="grid h-12 w-12 place-items-center text-2xl text-ink-muted">
        ×
      </Link>
      <div className="flex flex-1 flex-col justify-center gap-5">
        <MascotSays
          pose={check ? "proud" : "wave"}
          line={check ? mascotLines.check : pickLine(mascotLines.intro, levels.findIndex((l) => l.id === level.id))}
          size="h-32 w-32"
        />
        <div className="card flex flex-col gap-2">
          <p className="eyebrow">{check ? `Sectie ${level.section}` : `Level ${level.id}`}</p>
          <h1 className="text-2xl">{check ? pathTitle(level) : level.title}</h1>
          {level.learn && <p className="text-lg">Je leert {level.learn}</p>}
          {check && <p className="text-lg">Alles uit Sectie {level.section}. Fouten mag, ze komen terug.</p>}
          <p className="text-sm font-bold text-ink-muted">
            {count} vragen, ongeveer {minutes} minuten
          </p>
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
  const [page, setPage] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [turn, setTurn] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [checked, setChecked] = useState<{ ok: boolean } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [step, setStep] = useState<"result" | "question" | "yourTurn">("result");
  const section = useRef<HTMLElement>(null);
  const lastAction = useRef(0);

  useEffect(() => {
    lastAction.current = Date.now();
  }, []);

  // A mistake must be visible above the sheet: bring the first wrong item into view.
  useEffect(() => {
    if (!checked || checked.ok) return;
    const frame = requestAnimationFrame(() => {
      const wrong = section.current?.querySelector("[data-wrong]");
      const sheet = document.querySelector("footer.sheet");
      if (!wrong || !sheet) return;
      const item = wrong.getBoundingClientRect();
      const room = window.innerHeight - sheet.getBoundingClientRect().height - 12;
      // Too tall to fit: show its top. Otherwise move only as far as needed.
      if (item.top < 76 || item.height > room - 76) window.scrollBy(0, item.top - 76);
      else if (item.bottom > room) window.scrollBy(0, item.bottom - room);
    });
    return () => cancelAnimationFrame(frame);
  }, [checked]);

  if (result) {
    if (step === "yourTurn") return <YourTurnScreen level={level} persona={persona} />;
    if (step === "question" && level.appQuestion) {
      return <AppQuestionScreen question={level.appQuestion} onNext={() => setStep("yourTurn")} />;
    }
    return <ResultScreen level={level} result={result} onNext={() => setStep(level.appQuestion ? "question" : "yourTurn")} />;
  }

  const total = level.puzzles.length;
  const card = checked ? null : dueCard(level, seenCards, tried.length);
  const pages = card ? cardPages(card.text[persona]) : [];
  const slot = level.puzzles.find((p) => p.id === run.queue[0]) ?? level.puzzles[0];
  const puzzle = puzzleFor(slot, persona);
  const done = total - run.queue.length + (checked?.ok ? 1 : 0);
  const percent = Math.round((done / total) * 100);

  function nextCard() {
    practise(lastAction);
    if (page + 1 < pages.length) setPage(page + 1);
    else {
      setPage(0);
      setSeenCards(seenCards + 1);
    }
    window.scrollTo(0, 0);
  }

  function check() {
    if (!answer) return;
    practise(lastAction);
    const ok = checkAnswer(puzzle, answer);
    setChecked({ ok });
    if (!tried.includes(slot.id)) setTried([...tried, slot.id]);
    if (!ok && !missed.includes(slot.id)) setMissed([...missed, slot.id]);
    signal(ok ? "ok" : "wrong");
  }

  function next() {
    if (!checked) return;
    practise(lastAction);
    const after = recordAnswer(run, checked.ok);
    if (isFinished(after)) {
      finish(after.correct, after.mistakes);
      return;
    }
    setRun(after);
    setTurn(turn + 1);
    setAnswer(null);
    setChecked(null);
    window.scrollTo(0, 0);
  }

  function finish(correct: number, mistakes: number) {
    onFinished();
    const day = localDay();
    const xp = lessonXp(correct, mistakes);
    const accuracy = accuracyPct(total, missed.length);
    const before = readDevice().progress;
    const progress = account.finishLesson(level.id, { xp, accuracy });
    const device = readDevice();
    const moments = resultMoments({
      before,
      after: progress,
      levelId: level.id,
      perfect: mistakes === 0,
      goal: device.goal,
      today: device.today,
      day,
    });
    if (moments.some((m) => m.id === "goal")) {
      writeDevice({ ...device, today: { ...practiceOn(device.today, day), goalShown: true } });
    }
    const skill = LEVEL_SKILL[level.id];
    setResult({
      xp,
      accuracy,
      questions: total,
      perfect: mistakes === 0,
      streak: visibleStreak(progress, day),
      change: streakChange(before, day),
      skillBefore: skillXp(before)[skill],
      skillAfter: skillXp(progress)[skill],
      progress,
      moments,
    });
    signal("done");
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
          <i style={{ width: `${Math.max(percent, 8)}%` }} />
        </div>
      </header>

      <section ref={section} className="flex flex-1 flex-col px-5 pt-2 pb-6">
        {source && (
          // Open the first time, so nobody plays past the material without seeing it.
          <details className="quote mb-4" open={tried.length === 0}>
            <summary className="cursor-pointer py-2.5 font-extrabold">
              <span aria-hidden="true">📄 </span>Materiaal bij dit level
            </summary>
            <Rich text={source} />
          </details>
        )}
        <div className="my-auto flex flex-col gap-4">
          {card ? (
            <CardView key={`${seenCards}-${page}`} card={card} persona={persona} text={pages[page]} turn={seenCards + page} />
          ) : (
            <div key={turn} className="flex flex-col gap-4">
              <h1 className="text-xl">
                <Rich text={puzzle.question} />
              </h1>
              {puzzle.context &&
                (puzzle.type === "wat-check-je-eerst" || puzzle.type === "stuur-bij" ? (
                  <Rich text={asSentence(puzzle.context)} className="quote" />
                ) : (
                  <Rich text={puzzle.context} />
                ))}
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
        </div>
      </section>

      {card ? (
        <Footer>
          <button type="button" className="btn" onClick={nextCard}>
            Verder
          </button>
        </Footer>
      ) : checked ? (
        <FeedbackSheet
          ok={checked.ok}
          comeback={checked.ok && missed.includes(slot.id)}
          why={whyOf(puzzle)}
          turn={turn}
          onNext={next}
        />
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

/** Counts the time since the last step toward the daily goal. */
function practise(lastAction: { current: number }) {
  const now = Date.now();
  const device = readDevice();
  writeDevice({ ...device, today: addPractice(device.today, localDay(), now - lastAction.current) });
  lastAction.current = now;
}

function Footer({ children }: { children: React.ReactNode }) {
  return (
    <footer className="sticky bottom-0 bg-bg px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      {children}
    </footer>
  );
}

function FeedbackSheet({
  ok,
  comeback,
  why,
  turn,
  onNext,
}: {
  ok: boolean;
  /** Missed before, right now. */
  comeback: boolean;
  why: string | null;
  turn: number;
  onNext: () => void;
}) {
  const title = comeback
    ? "Nu heb je hem!"
    : ok
      ? pickLine(turn % 3 === 0 ? mascotLines.cheer : mascotLines.praise, turn)
      : pickLine(mascotLines.wrong, turn);
  const pose: Pose = ok ? (comeback || turn % 3 === 0 ? "cheer" : "proud") : turn % 2 ? "oops" : "think";
  return (
    <footer className={`sheet sticky bottom-0 ${ok ? "sheet-ok" : "sheet-err"}`}>
      <div className="flex items-start gap-3">
        <Mascot pose={pose} decorative className="h-14 w-14 flex-none" />
        <div className="sheet-text flex min-w-0 flex-1 flex-col gap-1" role="status">
          <h2 className="flex items-center gap-2 text-lg">
            <span className="sheet-mark" aria-hidden="true">
              {ok ? "✓" : "✗"}
            </span>
            {title}
          </h2>
          {why && (
            <p className="text-sm">
              <strong>Waarom:</strong> {why}
            </p>
          )}
          {!ok && <p className="text-sm font-extrabold">Deze vraag komt straks terug.</p>}
        </div>
      </div>
      <button type="button" className={`btn ${ok ? "btn-ok" : "btn-err"}`} onClick={onNext}>
        Verder
      </button>
    </footer>
  );
}

/** The one-line "waarom". True/false explains every statement in the list itself. */
function whyOf(puzzle: Puzzle): string | null {
  return puzzle.type === "waar-of-niet-waar" ? null : puzzle.why;
}

/** A situation written as a fragment still reads as a sentence. */
function asSentence(text: string): string {
  const out = text.charAt(0).toUpperCase() + text.slice(1);
  return /[.?!"”`)]$/.test(out) ? out : `${out}.`;
}

function seedOf(id: string): number {
  return [...id].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 100_000, 7);
}
