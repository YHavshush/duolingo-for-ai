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
  barDone,
  barNudges,
  barShare,
  dueCard,
  gradeItems,
  isComplete,
  isFinished,
  lessonXp,
  localDay,
  nameSentence,
  puzzleFor,
  recordAnswer,
  restoreRun,
  startRun,
  XP_PER_CORRECT,
  type Answer,
  type SavedRun,
} from "@/lib/game";
import { addPractice, practiceOn, resultMoments, streakChange } from "@/lib/moments";
import { GUEST_LEVEL_ID, isUnlocked, visibleStreak } from "@/lib/progress";
import { levelOf } from "@/lib/review";
import { clearOfEdge, planScroll, wholeBlocks } from "@/lib/scroll";
import { signal } from "@/lib/feedback";
import { clearRun, readDevice, readRun, useDevice, useHydrated, writeDevice, writeRun } from "@/lib/store";
import { asSentence, capital, curlyQuotes } from "@/lib/text";
import { useAccount } from "./AccountProvider";
import { AppQuestionScreen } from "./AppQuestionScreen";
import { CardView } from "./CardView";
import { NewCardScreen } from "./KeepCard";
import { Mascot, type Pose } from "./Mascot";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { pathTitle } from "./pathTitles";
import { Modal } from "./Modal";
import { MoreBelow, MoreInSheet } from "./MoreBelow";
import { NextButton } from "./NextButton";
import { gapLabels } from "./partLabels";
import { PuzzleView } from "./puzzles/PuzzleView";
import { ResultScreen, type Result } from "./ResultScreen";
import { ReviewDone, type ReviewResult } from "./ReviewDone";
import { Explained, Rich } from "./ui";
import { readDraft, YourTurnScreen } from "./YourTurnScreen";

/** Keeps out visitors without an account and levels that are still locked. */
export function LessonPlayer({ level }: { level: Level }) {
  const hydrated = useHydrated();
  const account = useAccount();
  const device = useDevice();
  // Once started, a run is never interrupted (finishing changes what is unlocked).
  const [started, setStarted] = useState<{ persona: Persona; saved: SavedRun | null; yourTurn?: boolean } | null>(null);

  // Next keeps a left page alive (hidden). A finished run must not come back on the next visit.
  const finished = useRef(false);
  useLayoutEffect(
    () => () => {
      const done = finished.current;
      finished.current = false;
      setStarted((s) => (done || s?.yourTurn ? null : s));
    },
    [],
  );

  if (started) {
    const { persona, saved, yourTurn } = started;
    if (yourTurn) return <YourTurnScreen level={level} persona={persona} />;
    return <Run level={level} persona={persona} saved={saved} onFinished={() => (finished.current = true)} />;
  }

  const isGuestLevel = level.id === GUEST_LEVEL_ID;
  // The account decides the persona and what is unlocked, so wait for it.
  const waiting =
    !hydrated || account.status === "loading" || (account.status === "user" && device.owner === null && !account.saveFailed);
  if (waiting) return <Gate title="Even laden…" />;
  if (account.status === "guest" && !isGuestLevel) {
    return (
      <Gate
        close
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
  // A reload halfway: straight back to the same question.
  const saved = restoreRun(level, device.persona, device.owner, readRun(level.id));
  if (saved) {
    setStarted({ persona: device.persona, saved });
    return null;
  }
  // Reloaded while writing a prompt: back to that screen, with the text.
  if (device.progress.completed[level.id] !== undefined && readDraft(level.id, device.persona)?.here) {
    setStarted({ persona: device.persona, saved: null, yourTurn: true });
    return null;
  }
  function start() {
    setStarted({ persona: device.persona, saved: null });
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
  close = false,
  children,
}: {
  title: string;
  text?: string;
  pose?: Pose;
  /** A cross to the path, where the start of a level has it. */
  close?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
      {close && (
        <Link href="/" aria-label="Sluiten" className={`absolute top-3 left-4.5 text-left ${CROSS}`}>
          ×
        </Link>
      )}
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
      <Link href="/" aria-label="Sluiten" className={`-ml-0.5 ${CROSS}`}>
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
          {!check && level.learn && <Rich text={`Je leert ${level.learn}`} className="text-lg" />}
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
  saved = null,
  onFinished,
}: {
  level: Level;
  persona: Persona;
  /** A review of missed questions: no level is finished, and it has its own ending. */
  review?: boolean;
  /** Where a reload left this level. */
  saved?: SavedRun | null;
  onFinished: () => void;
}) {
  const account = useAccount();
  const [run, setRun] = useState(() => saved?.run ?? startRun(level));
  const [seenCards, setSeenCards] = useState(saved?.seenCards ?? 0);
  const [page, setPage] = useState(saved?.page ?? 0);
  const [tried, setTried] = useState<string[]>(saved?.tried ?? []);
  const [missed, setMissed] = useState<string[]>(saved?.missed ?? []);
  const [turn, setTurn] = useState(saved?.turn ?? 0);
  /** Steps since the last question that counted: see `barShare`. */
  const [nudges, setNudges] = useState(saved?.nudges ?? 0);
  const [again, setAgain] = useState(saved?.again ?? false);
  const [answer, setAnswer] = useState<Answer | null>(saved?.checked?.answer ?? null);
  const [checked, setChecked] = useState<{ ok: boolean } | null>(saved?.checked ? { ok: saved.checked.ok } : null);
  const [result, setResult] = useState<Result | null>(null);
  const [reviewed, setReviewed] = useState<ReviewResult | null>(null);
  const [step, setStep] = useState<"result" | "card" | "question" | "yourTurn">("result");
  const section = useRef<HTMLElement>(null);
  const [materialOpen, setMaterialOpen] = useState(false);
  const [stopping, setStopping] = useState(false);
  /** The levels whose material was read: a review can hold questions from more than one. */
  const [materialRead, setMaterialRead] = useState<string[]>(saved?.materialRead ?? []);
  // Checking scrolled the question away: the sheet then repeats it.
  const [asked, setAsked] = useState(false);
  // Scrolling back up brings the question into view again: then the sheet leaves it out.
  const [gone, setGone] = useState(false);
  // Left out when the sheet would leave too little room to read the answers in.
  const [crowded, setCrowded] = useState(false);
  // After a right answer the explanation folds away when the answer does not fit above the sheet.
  // After a wrong one it is what you need, so it stays and the answers scroll.
  const [folded, setFolded] = useState(false);
  // The letter of a wrong pick that ended up behind the sheet: the sheet then names it.
  const [hiddenPick, setHiddenPick] = useState<string | null>(null);
  // The same for the right answer after a mistake.
  const [hiddenRight, setHiddenRight] = useState<string | null>(null);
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

  // Kept from the first answer on; finishing and stopping throw it away.
  useEffect(() => {
    if (review || result || tried.length === 0) return;
    const kept: SavedRun = {
      persona,
      owner: readDevice().owner,
      run,
      seenCards,
      page,
      tried,
      missed,
      turn,
      nudges,
      again,
      materialRead,
      checked: checked && answer ? { answer, ok: checked.ok } : null,
    };
    writeRun(level.id, kept);
  }, [review, result, level.id, persona, run, seenCards, page, tried, missed, turn, nudges, again, materialRead, checked, answer]);

  // After checking, the mistake and the right answer must sit above the sheet.
  useEffect(() => {
    if (!checked) return;
    const frame = requestAnimationFrame(() => {
      const root = section.current;
      const sheet = document.querySelector("footer.sheet");
      if (!root || !sheet) return;
      // Between the header and the sheet, clear of the "Meer" strip and the soft edge above it.
      const top = root.previousElementSibling?.getBoundingClientRect().height ?? 0;
      const room = window.innerHeight - sheet.getBoundingClientRect().height - STRIP_AND_EDGE - top;
      const fits = showAnswer(root, room, top);
      if (!fits && !folded && checked.ok) setFolded(true);
      else if (asked && room < MIN_ROOM) setCrowded(true);
      const away = questionGone(root);
      setGone(away);
      if (away) setAsked(true);
      // The letter of an option that is under the header, or behind the sheet or its "Meer" strip.
      const unseen = (mark: string) => {
        const em = root.querySelector(`button[${mark}] > em`);
        // Ticks, where more than one is right, name nothing.
        if (!em || !/^\w$/.test(em.textContent ?? "")) return null;
        const { bottom } = em.getBoundingClientRect();
        return bottom > sheet.getBoundingClientRect().top - STRIP || bottom <= top + QUESTION_SLIVER ? em.textContent : null;
      };
      const pick = unseen("data-wrong");
      if (pick) setHiddenPick(pick);
      const answer = !checked.ok && unseen("data-right");
      if (answer) setHiddenRight(answer);
    });
    return () => cancelAnimationFrame(frame);
  }, [checked, folded, asked, crowded, hiddenPick, hiddenRight]);

  useEffect(() => {
    if (!checked) return;
    const read = () => {
      if (section.current) setGone(questionGone(section.current));
    };
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, [checked]);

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
  const better = checked && !checked.ok && answer ? betterParts(puzzle, answer) : [];
  const numbered = puzzle.type === "klopt-dit";
  const share = barShare(barDone(run, checked?.ok ?? null, total), nudges, total);

  function nextCard() {
    practise(lastAction);
    setNudges(nudges + 1);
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
    setNudges(barNudges(run, ok, nudges, total));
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
    setAsked(false);
    setCrowded(false);
    setHiddenPick(null);
    setHiddenRight(null);
    setAgain(missed.includes(after.queue[0]));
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
    clearRun(level.id);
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
      thisDeviceOnly: account.status === "user" && !device.inAccount,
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
  const material = owner.source?.[persona];
  // A level looked up for a review is as written, so its quote marks are still straight.
  const source = material && curlyQuotes(material);
  function closeMaterial() {
    setMaterialOpen(false);
    setMaterialRead([...materialRead, owner.id]);
  }

  return (
    <main className="flex min-h-dvh flex-col">
      {/* Stays in view: how far you are and the way out, also after "Controleer" scrolled the question. */}
      <header className="soft-under sticky top-0 z-10 flex items-center gap-3 bg-bg pr-5 pl-4.5 pt-3 pb-2">
        {tried.length ? (
          // Closing throws the answers away, so ask first.
          <button type="button" aria-label="Sluiten" className={`${CROSS} cursor-pointer`} onClick={() => setStopping(true)}>
            ×
          </button>
        ) : (
          <Link href="/" aria-label="Sluiten" className={CROSS}>
            ×
          </Link>
        )}
        <div
          className="track"
          role="progressbar"
          aria-label="Voortgang"
          aria-valuenow={Math.round(share * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {/* An empty bar still shows its start, and every step after it is seen. */}
          <i style={{ width: `${8 + share * 92}%` }} />
        </div>
        {source && (
          // In the header, so the material costs no room on the screen.
          <button type="button" className="pill min-h-11 flex-none cursor-pointer text-sm" onClick={() => setMaterialOpen(true)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7" />
            </svg>
            Materiaal
          </button>
        )}
      </header>

      {/* On a laptop the button follows the answers instead of sitting at the far bottom. The feedback
          sheet does belong there: under it, on a short question, it would float with its corners cut off. */}
      <section ref={section} className={`flex flex-1 flex-col px-5 pt-2 pb-8 ${card || checked ? "" : "lg:flex-none"} ${!card && puzzle.type === "bouw" ? "snug:pt-0" : ""}`}>
        {card ? (
          <div className="my-auto flex flex-col gap-4">
            <CardView
              key={`${seenCards}-${page}`}
              card={card}
              persona={persona}
              text={pages[page] ?? pages[0]}
              turn={seenCards + page}
              title={pathTitle(level)}
            />
          </div>
        ) : (
          // From the top, so the question stays where it is between questions and on checking.
          <div
            key={turn}
            // A fill-in and a build are tighter on a low phone, so that the answers are in view.
            className={`flex flex-col gap-4 short:gap-2 ${puzzle.type === "vul-aan" ? "snug:gap-3" : ""} ${puzzle.type === "bouw" ? "snug:gap-2" : ""}`}
          >
            {(repeat || again) && (
              <p className={`eyebrow -mb-3 short:-mb-1 ${puzzle.type === "bouw" ? "snug:-mb-1" : ""}`}>{repeat ? "Even herhalen" : "Nog een keer"}</p>
            )}
            {/* A build places its tip itself: up here it pushes the first choice off a phone screen. */}
            {slot.tip && !repeat && puzzle.type !== "bouw" && (
              <div className="flex items-center gap-3">
                <Mascot pose="wave" decorative className="h-14 w-14 flex-none short:hidden" />
                <div className="bubble bubble-left !text-base short:!py-1 short:after:hidden">
                  <p className="eyebrow">Tip</p>
                  <Explained text={slot.tip} className="font-body" />
                </div>
              </div>
            )}
            <h1 className={puzzle.type === "bouw" ? "text-lg snug:leading-tight" : "text-xl"}>
              <Rich text={puzzle.question} />
            </h1>
            {puzzle.context && (
              <Rich
                text={asSentence(puzzle.context)}
                className={puzzle.type === "wat-check-je-eerst" || puzzle.type === "stuur-bij" ? "quote" : puzzle.type === "bouw" ? "snug:leading-snug" : ""}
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
                <Rich text={puzzle.source} className={`quote ${puzzle.type === "vul-aan" ? "snug:!py-2" : ""}`} />
              ))}
            <PuzzleView
              puzzle={puzzle}
              answer={answer}
              checked={checked !== null}
              onAnswer={setAnswer}
              seed={seedOf(slot.id) + turn}
              tip={repeat ? undefined : slot.tip}
            />
            {/* With three weak pieces the sheet is full: the reason then stands on the page. */}
            {better.length >= 3 && puzzle.type === "bouw" && (
              <p>
                <strong>Waarom:</strong> {capital(puzzle.why)}
              </p>
            )}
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
            <MoreInSheet />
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
          <Link
            href="/"
            className="btn btn-sec"
            onClick={() => {
              if (!review) clearRun(level.id);
              onFinished();
            }}
          >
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
          better={better}
          // These say nothing without the screen they belong to.
          question={asked && gone && !crowded && !BARE_QUESTIONS.includes(puzzle.question) ? puzzle.question.replace(/\*\*?|`/g, "") : null}
          turn={turn}
          folded={folded}
          picked={hiddenPick && (numbered ? `zin ${hiddenPick}` : hiddenPick)}
          right={hiddenRight && (numbered ? nameSentence(puzzle.question, hiddenRight) : `Goed is ${hiddenRight}.`)}
          score={!checked.ok && !!answer && puzzle.type === "waar-of-niet-waar" ? scoreLine(gradeItems(puzzle, answer)) : null}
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

/** The "Meer" strip above the sheet, and how much of a question under the header cannot be read. */
const STRIP = 44;
const QUESTION_SLIVER = 12;
/** The 44px "Meer" strip, its 14px soft edge and the 4px shadow under a card. */
const STRIP_AND_EDGE = 62;
/** Less than this between header and sheet, and the answers can no longer be read by scrolling. */
const MIN_ROOM = 120;

/** A few pixels under the header still count as out of view: nobody can read them. */
function questionGone(root: HTMLElement): boolean {
  const header = root.previousElementSibling?.getBoundingClientRect().height ?? 0;
  const question = root.querySelector("h1");
  return !!question && question.getBoundingClientRect().bottom <= header + QUESTION_SLIVER;
}

/** Questions that the sheet does not repeat. */
const BARE_QUESTIONS = ["Vul aan", "Maak je bericht aan de assistent af", "Waar of niet waar?"];

/** The × that leaves a level: its glyph starts on the left margin of the text. */
const CROSS = "grid h-12 w-11 items-center justify-items-start text-2xl text-ink-muted";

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
  const most = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
  const lines = boxes(LINES);
  const by = clearOfEdge(wholeBlocks(plan.by, lines, Math.min(...answer.map((b) => b.top)), most), lines);
  if (by) window.scrollBy(0, by);
  return fits;
}

function FeedbackSheet({
  ok,
  ownWords,
  partly,
  comeback,
  why,
  better,
  question,
  turn,
  folded,
  picked,
  right,
  score,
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
  /** After a wrong build: the stronger piece per weak gap. It takes the place of `why`. */
  better: { label: string; text: string }[];
  /** Given when the question itself is out of view. */
  question: string | null;
  turn: number;
  /** Too little room: the explanation waits behind a button. */
  folded: boolean;
  /** The learner's own wrong pick, when it is out of view. */
  picked: string | null;
  /** Names the right answer, when that one is out of view after a mistake. */
  right: string | null;
  /** Several statements in one question: how many were right. The second mistake can be out of view. */
  score: string | null;
  onNext: () => void;
}) {
  const [open, setOpen] = useState(false);
  // Passed, but not judged: neither a tick nor a party.
  const own = ok && ownWords;
  const title = own
    ? "Lees je eigen woorden na"
    : comeback
    ? "Nu heb je hem!"
    : ok
      ? pickLine(turn % 3 === 0 ? mascotLines.cheer : mascotLines.praise, turn)
      : partly
        ? "Nog niet helemaal"
        : pickLine(mascotLines.wrong, turn);
  const pose: Pose = own ? "idle" : ok ? (comeback || turn % 3 === 0 ? "cheer" : "proud") : turn % 2 ? "oops" : "think";
  return (
    <footer className={`sheet sticky bottom-0 ${own ? "sheet-own" : ok ? "sheet-ok" : "sheet-err"}`}>
      <MoreBelow />
      {question && <p className="mt-1.5 text-sm leading-snug text-ink-muted">Vraag: {question}</p>}
      <div className="flex items-center gap-2" role="status">
        <Mascot pose={pose} decorative className="h-11 w-11 flex-none" />
        <span className="sheet-mark" aria-hidden="true">
          {own ? "✎" : ok ? "✓" : "✗"}
        </span>
        <h2 className="mr-auto text-lg">{title}</h2>
        {why && folded && (
          <button type="button" className="textlink flex-none text-sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Verberg" : "Waarom?"}
          </button>
        )}
      </div>
      {score && <p className="font-extrabold">{score}</p>}
      {(picked || right) && (
        <p className="font-extrabold">{[picked && `Jij koos ${picked}.`, right].filter(Boolean).join(" ")}</p>
      )}
      {better.length > 0 ? (
        // Never cut off: this is the answer to their own mistake.
        <div className="sheet-text flex max-h-none flex-col gap-3">
          {better.map(({ label, text }) => (
            <p key={label}>
              <strong>Sterker ({label}):</strong> {text}
            </p>
          ))}
          {/* With three weak pieces the page says it, under the build. */}
          {why && better.length < 3 && (
            <p>
              <strong>Waarom:</strong> {capital(why)}
            </p>
          )}
        </div>
      ) : (
        why &&
        (!folded || open) && (
          <p className="sheet-text">
            <strong>Waarom:</strong> {capital(why)}
          </p>
        )
      )}
      {!ok && <p className="mt-1.5 font-extrabold">Deze vraag komt straks terug.</p>}
      {/* With the gap of the sheet: 14px above the button. */}
      <NextButton className={`mt-2 ${own ? "" : ok ? "btn-ok" : "btn-err"}`} onClick={onNext}>
        Verder
      </NextButton>
    </footer>
  );
}

const scoreLine = (grades: Record<string, boolean>) => {
  const all = Object.values(grades);
  return `${all.filter(Boolean).length} van de ${all.length} goed`;
};

/** The one-line "waarom". True/false explains every statement in the list itself. */
function whyOf(puzzle: Puzzle): string | null {
  return puzzle.type === "waar-of-niet-waar" ? null : puzzle.why;
}

function betterParts(puzzle: Puzzle, answer: Answer) {
  if (puzzle.type !== "bouw") return [];
  const grades = gradeItems(puzzle, answer);
  return puzzle.gaps.flatMap((g, i) =>
    grades[i] ? [] : [{ label: gapLabels[g.part], text: g.options.find((o) => !o.weak)?.text ?? "" }],
  );
}

function seedOf(id: string): number {
  return [...id].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 100_000, 7);
}
