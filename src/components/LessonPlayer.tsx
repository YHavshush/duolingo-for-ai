"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { levels } from "@/content/levels";
import type { Level, Persona, Puzzle } from "@/content/types";
import { track } from "@/lib/analytics";
import { cardPages } from "@/lib/cards";
import {
  accuracyPct,
  checkAnswer,
  dueCard,
  gradeItems,
  isComplete,
  isFinished,
  lessonXp,
  localDay,
  puzzleFor,
  recordAnswer,
  startRun,
  XP_PER_CORRECT,
  type Answer,
} from "@/lib/game";
import { addPractice, practiceOn, resultMoments, streakChange } from "@/lib/moments";
import { GUEST_LEVEL_ID, isUnlocked, visibleStreak } from "@/lib/progress";
import { levelOf } from "@/lib/review";
import { planScroll, wholeBlocks } from "@/lib/scroll";
import { signal } from "@/lib/feedback";
import { readDevice, useDevice, useHydrated, writeDevice } from "@/lib/store";
import { asSentence, capital } from "@/lib/text";
import { useAccount } from "./AccountProvider";
import { AppQuestionScreen } from "./AppQuestionScreen";
import { CardView } from "./CardView";
import { NewCardScreen } from "./KeepCard";
import { Mascot, type Pose } from "./Mascot";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { pathTitle } from "./pathTitles";
import { Modal } from "./Modal";
import { MoreBelow } from "./MoreBelow";
import { NextButton } from "./NextButton";
import { PuzzleView } from "./puzzles/PuzzleView";
import { ResultScreen, type Result } from "./ResultScreen";
import { ReviewDone, type ReviewResult } from "./ReviewDone";
import { Explained, Rich } from "./ui";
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
  function start() {
    setStarted(device.persona);
    track("lesson_started", {
      level: level.id,
      persona: device.persona,
      signed_in: account.status === "user",
      replay: device.progress.completed[level.id] !== undefined,
    });
  }
  return <Intro level={level} persona={device.persona} onStart={start} />;
}

export function Gate({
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
      <Mascot pose={pose} className="mx-auto h-48 w-48" decorative />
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
  const minutes = Math.max(2, Math.round((count + level.cards.filter((c) => c.text[persona]).length + (level.remember ? 1 : 0)) * 0.4));
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-3 pb-6">
      <Link href="/" aria-label="Sluiten" className="-ml-1 grid h-12 w-11 place-items-center text-2xl text-ink-muted">
        ×
      </Link>
      <div className="flex flex-1 flex-col justify-center gap-5 pb-5">
        <MascotSays
          pose={check ? "proud" : "wave"}
          line={check ? mascotLines.check : pickLine(mascotLines.intro, levels.findIndex((l) => l.id === level.id))}
          size="h-40 w-40 short:h-28 short:w-28"
          layout="column"
        />
        <div className="card flex flex-col gap-2">
          <p className="eyebrow">{check ? `Sectie ${level.section}` : `Level ${level.id}`}</p>
          {/* Long titles get a smaller size, so that three balanced lines hold them. */}
          <h1 className={`line-clamp-3 text-balance ${!check && level.title.length > 34 ? "text-xl" : "text-2xl"}`}>
            {check ? pathTitle(level) : level.title}
          </h1>
          {!check && level.learn && <p className="text-lg">Je leert {level.learn}</p>}
          {check && <p className="text-lg">Alles uit Sectie {level.section}. Fouten maken mag: die vragen komen terug.</p>}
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

export function Run({
  level,
  persona,
  review = false,
  onFinished,
}: {
  level: Level;
  persona: Persona;
  /** A review of missed questions: no level is finished, and it has its own ending. */
  review?: boolean;
  onFinished: () => void;
}) {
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
  const [reviewed, setReviewed] = useState<ReviewResult | null>(null);
  const [step, setStep] = useState<"result" | "card" | "question" | "yourTurn">("result");
  const section = useRef<HTMLElement>(null);
  const [materialOpen, setMaterialOpen] = useState(false);
  const [stopping, setStopping] = useState(false);
  /** The levels whose material was read: a review can hold questions from more than one. */
  const [materialRead, setMaterialRead] = useState<string[]>([]);
  // The explanation folds away when the answer does not fit above the sheet.
  const [folded, setFolded] = useState(false);
  const lastAction = useRef(0);

  useEffect(() => {
    lastAction.current = Date.now();
  }, []);

  // Next keeps a left page alive: an open sheet must not come back with it.
  useLayoutEffect(
    () => () => {
      setMaterialOpen(false);
      setStopping(false);
    },
    [],
  );

  // After checking, the mistake and the right answer must sit above the sheet.
  useEffect(() => {
    if (!checked) return;
    const frame = requestAnimationFrame(() => {
      const root = section.current;
      const sheet = document.querySelector("footer.sheet");
      if (!root || !sheet) return;
      // Between the header and the sheet, with room for the "Meer" button on top of the sheet.
      const top = root.previousElementSibling?.getBoundingClientRect().height ?? 0;
      const room = window.innerHeight - sheet.getBoundingClientRect().height - 40 - top;
      const fits = showAnswer(root, room, top);
      if (!fits && !folded) setFolded(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [checked, folded]);

  if (reviewed) return <ReviewDone result={reviewed} />;
  if (result) {
    const afterCard = () => setStep(level.appQuestion ? "question" : "yourTurn");
    if (step === "card" && level.remember) {
      return <NewCardScreen level={level} card={level.remember} isNew={!result.replay} onNext={afterCard} />;
    }
    if (step === "yourTurn") return <YourTurnScreen level={level} persona={persona} />;
    if (step === "question" && level.appQuestion) {
      return <AppQuestionScreen question={level.appQuestion} onNext={() => setStep("yourTurn")} />;
    }
    return <ResultScreen level={level} result={result} onNext={level.remember ? () => setStep("card") : afterCard} />;
  }

  const total = level.puzzles.length;
  const card = checked ? null : dueCard(level, seenCards, tried.length);
  const pages = card ? cardPages(card.text[persona]) : [];
  const slot = level.puzzles.find((p) => p.id === run.queue[0]) ?? level.puzzles[0];
  const puzzle = puzzleFor(slot, persona);
  // Right before, asked again so that a missed question does not come back right away.
  const repeat = run.done.includes(slot.id);
  const isLast = checked?.ok && run.queue.length === 1;
  // Only full once nothing is left: a missed repeat still has to come back.
  const done = Math.min(run.correct + (checked?.ok && !repeat ? 1 : 0), isLast ? total : total - 1);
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
    // Not in a review: its answers would mix with the first tries that say how hard a question is.
    if (!review) {
      track("question_answered", {
        level: level.id,
        puzzle: slot.id,
        type: puzzle.type,
        ok,
        first_try: !tried.includes(slot.id),
      });
    }
    if (!tried.includes(slot.id)) setTried([...tried, slot.id]);
    if (!ok && !repeat && !missed.includes(slot.id)) setMissed([...missed, slot.id]);
    signal(ok ? "ok" : "wrong");
  }

  function next() {
    if (!checked) return;
    practise(lastAction);
    const after = recordAnswer(run, checked.ok);
    if (isFinished(after)) {
      if (review) finishReview(after.correct);
      else finish(after.correct, after.mistakes);
      return;
    }
    setRun(after);
    setTurn(turn + 1);
    setFolded(false);
    setAnswer(null);
    setChecked(null);
    window.scrollTo(0, 0);
  }

  function finishReview(correct: number) {
    onFinished();
    const day = localDay();
    const xp = correct * XP_PER_CORRECT;
    const before = readDevice().progress;
    const progress = account.finishReview({ xp, asked: level.puzzles.map((p) => p.id), missed });
    track("review_finished", { questions: total, missed: missed.length });
    setReviewed({ xp, missed: missed.length, streak: visibleStreak(progress, day), change: streakChange(before, day) });
    signal("done");
  }

  function finish(correct: number, mistakes: number) {
    onFinished();
    const day = localDay();
    const xp = lessonXp(correct, mistakes);
    const accuracy = accuracyPct(total, missed.length);
    const before = readDevice().progress;
    const progress = account.finishLesson(level.id, { xp, accuracy, missed });
    track("lesson_finished", {
      level: level.id,
      persona,
      signed_in: account.status === "user",
      replay: before.completed[level.id] !== undefined,
      accuracy,
      mistakes,
    });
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
    setResult({
      xp,
      accuracy,
      perfect: mistakes === 0,
      streak: visibleStreak(progress, day),
      change: streakChange(before, day),
      replay: before.completed[level.id] !== undefined,
      progress,
      moments,
    });
    signal("done");
  }

  // A question in a review brings the material of its own level.
  const owner = (review && levelOf(slot.id)) || level;
  const source = owner.source?.[persona];
  function closeMaterial() {
    setMaterialOpen(false);
    setMaterialRead([...materialRead, owner.id]);
  }

  return (
    <main className="flex min-h-dvh flex-col">
      {/* Stays in view: how far you are and the way out, also after "Controleer" scrolled the question. */}
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-bg pr-5 pl-4 pt-3 pb-2">
        {tried.length ? (
          // Closing throws the answers away, so ask first.
          <button type="button" aria-label="Sluiten" className="grid h-12 w-11 cursor-pointer place-items-center text-2xl text-ink-muted" onClick={() => setStopping(true)}>
            ×
          </button>
        ) : (
          <Link href="/" aria-label="Sluiten" className="grid h-12 w-11 place-items-center text-2xl text-ink-muted">
            ×
          </Link>
        )}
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
        {source && (
          // In the header, so the material costs no room on the screen.
          <button type="button" className="pill min-h-11 flex-none cursor-pointer text-sm" onClick={() => setMaterialOpen(true)}>
            <span aria-hidden="true">📄</span> Materiaal
          </button>
        )}
      </header>

      <section ref={section} className="flex flex-1 flex-col px-5 pt-2 pb-6">
        {card ? (
          <div className="my-auto flex flex-col gap-4">
            <CardView
              key={`${seenCards}-${page}`}
              card={card}
              persona={persona}
              text={pages[page]}
              turn={seenCards + page}
              title={pathTitle(level)}
            />
          </div>
        ) : (
          // From the top, so the question stays where it is between questions and on checking.
          <div key={turn} className="flex flex-col gap-4 short:gap-2">
            {repeat && <p className="eyebrow -mb-3 short:-mb-1">Even herhalen</p>}
            {slot.tip && !repeat && (
              <div className="flex items-center gap-3">
                <Mascot pose="wave" decorative className="h-14 w-14 flex-none short:hidden" />
                <div className="bubble bubble-left !text-base short:!py-1 short:after:hidden">
                  <p className="eyebrow">Tip</p>
                  <Explained text={slot.tip} className="font-body" />
                </div>
              </div>
            )}
            <h1 className={puzzle.type === "bouw" ? "text-lg" : "text-xl"}>
              <Rich text={puzzle.question} />
            </h1>
            {puzzle.context && (
              <Rich
                text={asSentence(puzzle.context)}
                className={puzzle.type === "wat-check-je-eerst" || puzzle.type === "stuur-bij" ? "quote" : ""}
              />
            )}
            {puzzle.source &&
              (puzzle.type === "klopt-dit" ? (
                // One message per block, so you find back who said what.
                <div className="quote source flex flex-col gap-2" role="region" aria-label="Bron">
                  {puzzle.source.split("\n").map((line, i) => (
                    <Rich key={i} text={line} />
                  ))}
                </div>
              ) : (
                <Rich text={puzzle.source} className="quote" />
              ))}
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

      {/* Shown once by itself at the first question, so nobody plays past the material. */}
      {source && (materialOpen || (!materialRead.includes(owner.id) && !card)) && (
        <Modal title={review ? "Materiaal bij deze vraag" : "Materiaal bij dit level"} onClose={closeMaterial}>
          {/* One message per block, so you find back who said what. */}
          <div className="quote flex flex-col gap-3">
            {source.split("\n").map((line, i) => (
              <Rich key={i} text={line} />
            ))}
          </div>
          <div className="modal-dock">
            <button type="button" className="btn" onClick={closeMaterial}>
              Sluiten
            </button>
          </div>
        </Modal>
      )}

      {stopping && (
        <Modal title="Nu stoppen?" onClose={() => setStopping(false)}>
          <p>{review ? "Dan begint de herhaling de volgende keer opnieuw." : "Dan begin je dit level de volgende keer opnieuw."}</p>
          <button type="button" className="btn" onClick={() => setStopping(false)}>
            Doorgaan
          </button>
          <Link href="/" className="btn btn-sec" onClick={onFinished}>
            Stoppen
          </Link>
        </Modal>
      )}

      {card ? (
        <Footer>
          <NextButton key={`${seenCards}-${page}`} onClick={nextCard}>
            Verder
          </NextButton>
        </Footer>
      ) : checked ? (
        <FeedbackSheet
          ok={checked.ok}
          ownWords={!!answer && "picks" in answer && answer.picks.some((p) => !!p && "text" in p)}
          partly={!checked.ok && !!answer && Object.values(gradeItems(puzzle, answer)).some(Boolean)}
          comeback={checked.ok && !repeat && missed.includes(slot.id)}
          why={whyOf(puzzle)}
          turn={turn}
          folded={folded}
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
      <MoreBelow />
      {children}
    </footer>
  );
}

/** Things with a line of text to cut through. No containers: a list or card as a whole held the scroll back. */
const LINES = "h1, p, .opt";

/** Scrolls the mistake and the right answer into the room above the sheet (see planScroll). */
function showAnswer(root: HTMLElement, room: number, header: number): boolean {
  // Measured from under the header, which covers the top of the screen.
  const boxes = (query: string) =>
    [...root.querySelectorAll(query)].map((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      return { top: top - header, bottom: bottom - header };
    });
  const targets = {
    wrong: boxes("[data-wrong]"),
    missed: boxes("[data-missed]"),
    right: boxes("[data-right]")[0],
    more: boxes("[data-more]")[0],
  };
  const plan = planScroll(targets, room);
  const { fits } = plan;
  const answer = [targets.wrong[0], targets.missed[0] ?? targets.right].filter((b) => b !== undefined);
  const by = wholeBlocks(plan.by, boxes(LINES), Math.min(...answer.map((b) => b.top)));
  if (by) window.scrollBy(0, by);
  return fits;
}

function FeedbackSheet({
  ok,
  ownWords,
  partly,
  comeback,
  why,
  turn,
  folded,
  onNext,
}: {
  ok: boolean;
  /** Passed with words the app can't judge. */
  ownWords: boolean;
  /** Wrong, but some of the items were right. */
  partly: boolean;
  /** Missed before, right now. */
  comeback: boolean;
  why: string | null;
  turn: number;
  /** Too little room: the explanation waits behind a button. */
  folded: boolean;
  onNext: () => void;
}) {
  const [open, setOpen] = useState(false);
  const title = ok && ownWords
    ? "Lees je eigen woorden na"
    : comeback
    ? "Nu heb je hem!"
    : ok
      ? pickLine(turn % 3 === 0 ? mascotLines.cheer : mascotLines.praise, turn)
      : partly
        ? "Nog niet helemaal"
        : pickLine(mascotLines.wrong, turn);
  const pose: Pose = ok ? (comeback || turn % 3 === 0 ? "cheer" : "proud") : turn % 2 ? "oops" : "think";
  return (
    <footer className={`sheet sticky bottom-0 ${ok ? "sheet-ok" : "sheet-err"}`}>
      <MoreBelow />
      <div className="flex items-center gap-2" role="status">
        <Mascot pose={pose} decorative className="h-11 w-11 flex-none" />
        <span className="sheet-mark" aria-hidden="true">
          {ok ? "✓" : "✗"}
        </span>
        <h2 className="mr-auto text-lg">{title}</h2>
        {why && folded && (
          <button type="button" className="textlink flex-none text-sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Verberg" : "Waarom?"}
          </button>
        )}
      </div>
      {why && (!folded || open) && (
        <p className="sheet-text">
          <strong>Waarom:</strong> {capital(why)}
        </p>
      )}
      {!ok && <p className="mb-2 font-extrabold">Deze vraag komt straks terug.</p>}
      <NextButton className={ok ? "btn-ok" : "btn-err"} onClick={onNext}>
        Verder
      </NextButton>
    </footer>
  );
}

/** The one-line "waarom". True/false explains every statement in the list itself. */
function whyOf(puzzle: Puzzle): string | null {
  return puzzle.type === "waar-of-niet-waar" ? null : puzzle.why;
}

function seedOf(id: string): number {
  return [...id].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 100_000, 7);
}
