"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EXAMPLES, TASKS } from "@/content/tasks";
import type { Level, Persona } from "@/content/types";
import { track } from "@/lib/analytics";
import type { CoachFeedback } from "@/lib/coach";
import { ALL_THERE, reviewLocally } from "@/lib/coach/local";
import { goalProgress } from "@/lib/moments";
import { localDay } from "@/lib/game";
import { clearRun, readDevice, readRun, useDevice, writeRun } from "@/lib/store";
import { curlyQuotes } from "@/lib/text";
import { useAccount } from "./AccountProvider";
import { ConsentSheet } from "./ConsentSheet";
import { FeedbackCard, type Reviewed } from "./FeedbackCard";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { MoreBelow } from "./MoreBelow";
import { Mascot, type Pose } from "./Mascot";
import { Flame, Rich, unbroken } from "./ui";

/** A blank like [onderwerp] that the learner fills in. */
const hasBlank = (text = "") => /\[[^\]\n]+\]/.test(text);

/** The typed prompt, in this tab only. Stored as a "run", so signing out throws it away too. */
type Draft = { persona: Persona; owner: string | null; prompt: string; here: boolean };
const draftId = (levelId: string) => `jouwbeurt:${levelId}`;

/** This learner's own draft for this level, if there is one. */
export function readDraft(levelId: string, persona: Persona): Draft | null {
  const draft = readRun(draftId(levelId)) as Draft | null;
  return draft && draft.persona === persona && draft.owner === readDevice().owner ? draft : null;
}

/** "Jouw beurt": one step (write a prompt, get feedback); the rest is optional. */
export function YourTurnScreen({ level, persona }: { level: Level; persona: Persona }) {
  const account = useAccount();
  const router = useRouter();
  const { consent } = useDevice();
  const turn = level.yourTurn[persona];
  const [prompt, setPrompt] = useState(() => readDraft(level.id, persona)?.prompt ?? "");
  const [reviewed, setReviewed] = useState<Reviewed | null>(null);
  const feedback = reviewed?.feedback ?? null;
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [asking, setAsking] = useState(false);
  const [tried, setTried] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [saving, setSaving] = useState(false);
  /** "Pas je prompt aan" was tapped: the check button is back before anything changed. */
  const [editing, setEditing] = useState(false);
  /** The start of a long prompt has scrolled out of the field. */
  const [above, setAbove] = useState(false);

  // `here` stays only when the tab is reloaded: leaving the screen takes it away.
  useEffect(() => {
    // Emptied: the draft goes too. This runs after the cleanup below, so the cleared state wins.
    if (!prompt) {
      clearRun(draftId(level.id));
      return;
    }
    writeRun(draftId(level.id), { persona, owner: readDevice().owner, prompt, here: true } satisfies Draft);
    return () => {
      const draft = readDraft(level.id, persona);
      if (draft) writeRun(draftId(level.id), { ...draft, here: false });
    };
  }, [prompt, level.id, persona]);

  const result = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const exampleRef = useRef<HTMLDivElement>(null);
  const checkButton = useRef<HTMLButtonElement>(null);

  // The text changed since the check, also by typing on while it was busy: the feedback is about the older one.
  const older = !!reviewed && prompt.trim() !== reviewed.prompt;

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  // The feedback starts below the fold: bring it into view when it arrives (or an error), unless the learner is typing on.
  // While checking again ("busy") the old card stays where it is: no scroll then.
  useEffect(() => {
    if (state === "busy") return;
    if ((reviewed || state === "error") && document.activeElement !== input.current) result.current?.scrollIntoView({ block: "start" });
  }, [reviewed, state]);

  useEffect(() => {
    if (showExample) exampleRef.current?.scrollIntoView({ block: "nearest" });
  }, [showExample]);

  // Typing on after a check: the line that says where the feedback is, and the button under it, come
  // into view, also when a long prompt pushed them down. Once: later keystrokes leave the screen alone.
  useEffect(() => {
    if (older && document.activeElement === input.current) checkButton.current?.scrollIntoView({ block: "nearest" });
  }, [older]);

  // Next keeps a left page alive: an open sheet must not come back with it.
  useLayoutEffect(() => () => setAsking(false), []);

  async function review(aiConsent: boolean) {
    setState("busy");
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ levelId: level.id, persona, prompt, aiConsent }),
      });
      if (!response.ok) throw new Error(`Coach answered ${response.status}`);
      // Keep the text that was checked with its feedback: the marks refer to it.
      const feedback = (await response.json()) as Reviewed["feedback"];
      setReviewed({ feedback, prompt: prompt.trim() });
      setEditing(false);
      setState("idle");
      track("prompt_checked", {
        level: level.id,
        ai: aiConsent,
        found: feedback.parts.filter((p) => p.found).length,
        total: feedback.parts.length,
      });
    } catch {
      // Whoever chose the simple tips gets them, also without a connection.
      if (!aiConsent) reviewHere();
      else setState("error");
      track("prompt_failed", { level: level.id });
    }
    setTried(true);
  }

  /** No connection: the word rules also work on the device itself. */
  function reviewHere() {
    setReviewed({ feedback: reviewLocally({ levelId: level.id, persona, prompt }), prompt: prompt.trim() });
    setEditing(false);
    setState("idle");
  }

  function done() {
    if (!tried && state !== "busy") track("prompt_skipped", { level: level.id });
    clearRun(draftId(level.id));
    // A guest has just finished a first lesson: the moment to offer an account.
    if (account.status === "guest") {
      setSaving(true);
      track("save_offered", {});
      window.scrollTo(0, 0);
    } else router.push("/");
  }

  if (saving) return <SaveProgress />;

  const example = showExample || tried;
  const unchecked = !!prompt.trim() && prompt.trim() !== reviewed?.prompt;
  const missing = !!feedback && !feedback.summary.includes(ALL_THERE);
  const task = TASKS[level.id][persona];
  const [pose, line] = coachSays(state, feedback, prompt.length);
  const examplePrompt = EXAMPLES[level.id] ?? turn.prompt;
  const check = () => (consent === null ? setAsking(true) : void review(consent));
  const blankHint = <p className="text-sm font-bold">Vul zelf in wat tussen [haakjes] staat.</p>;
  const adjust = () => {
    setEditing(true);
    input.current?.scrollIntoView({ block: "center" });
    input.current?.focus({ preventScroll: true });
  };

  return (
    // With "Verder" docked, padding under it would lift it at the end of the page.
    // A wider column on a laptop: the feedback is long.
    <main className={`flex min-h-dvh flex-col gap-4 snug:gap-3 short:gap-2 px-5 pt-3 short:pt-2 lg:w-[36rem] lg:self-center ${tried ? "" : "pb-5"}`}>
      <div className="-mb-2 flex min-h-11 items-center gap-2">
        <button
          type="button"
          aria-label="Sluiten"
          className="-ml-0.5 grid h-11 w-11 flex-none cursor-pointer items-center justify-items-start text-2xl text-ink-muted"
          onClick={done}
        >
          ×
        </button>
        <p className="eyebrow mr-auto">Jouw beurt</p>
        {!tried && (
          <button type="button" className="textlink flex-none" onClick={done}>
            Overslaan
          </button>
        )}
      </div>
      <h1 className="text-xl text-balance">Schrijf zelf een prompt voor deze opdracht</h1>
      <p className="card text-lg">{unbroken(curlyQuotes(task))}</p>
      {hasBlank(task) && blankHint}

      <label className="field">
        Jouw prompt
        <span className="relative flex">
          <textarea
            ref={input}
            // Grows with the text, to about eight lines on a low phone. There it starts lower, so the button stays in view;
            // a low laptop window has no browser bars or keyboard over it, so there it may grow further.
            className={`input [field-sizing:content] min-h-32 max-h-80 snug:min-h-20 snug:max-h-57 lg:snug:max-h-64 ${prompt ? "not-supports-[field-sizing:content]:snug:h-32" : "not-supports-[field-sizing:content]:snug:h-20"}`}
            rows={4}
            maxLength={4000}
            value={prompt}
            placeholder="Typ je prompt…"
            onScroll={(e) => setAbove(e.currentTarget.scrollTop > 4)}
            // The feedback stays: its tips are needed while changing the text.
            onChange={(e) => setPrompt(e.target.value)}
          />
          {/* The same sign as under "Meer": there is more above this line. */}
          {above && <span aria-hidden="true" className="pointer-events-none absolute inset-x-1 top-0.5 h-6 rounded-md bg-linear-to-b from-surface to-transparent" />}
        </span>
      </label>
      <p className="text-sm text-ink-muted">
        {consent === false
          ? "Onze eigen server kijkt je tekst na; er gaat niets naar een AI‑dienst."
          : "Typ geen namen of andere persoonsgegevens."}
      </p>
      {/* The feedback is further down, out of sight after typing on. */}
      {/* Always in the page, so that a screen reader announces the text when it appears. Empty and out of the flow until then. */}
      {/* While checking again its room stays, so the button does not jump under the finger. */}
      <p role="status" className={`text-center text-sm font-bold ${older && state !== "error" ? (state === "busy" ? "invisible" : "") : "sr-only"}`}>
        {older && state !== "error" && (
          <>
            Feedback op je vorige versie staat hieronder <span aria-hidden="true">↓</span>
          </>
        )}
      </p>
      {/* Once checked there is nothing to check until the text changes: then it shows, but off. */}
      {state !== "error" && (!reviewed || editing || older) && (
        <button
          ref={checkButton}
          type="button"
          // Clear of the bar at the bottom and its "Meer" strip.
          className={`btn ${tried ? "scroll-mb-36" : "scroll-mb-4"}`}
          disabled={!unchecked || state === "busy"}
          onClick={check}
        >
          {state === "busy" ? "Even kijken…" : "Check mijn prompt"}
        </button>
      )}
      {/* After checking, the feedback card is the one headline. */}
      {!reviewed && state !== "error" && (!tried || state === "busy") && (
        // Not on a low phone before the check: the example button below would be out of view.
        <div role="status" className={state === "idle" ? "snug:hidden" : undefined}>
          <MascotSays pose={pose} line={line} />
        </div>
      )}
      <div ref={result} className="flex scroll-mt-2 scroll-mb-28 flex-col gap-4 snug:gap-3 short:gap-2 empty:hidden">
        {state === "error" && (
          <div role="alert" className="card flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Mascot pose="oops" className="h-16 w-16 flex-none" decorative />
              <p className="font-extrabold">Feedback ophalen lukt nu niet.</p>
            </div>
            <button type="button" className="btn" onClick={check}>
              Opnieuw proberen
            </button>
            <button type="button" className="btn btn-sec" onClick={reviewHere}>
              Geef me simpele tips
            </button>
          </div>
        )}
        {/* A new check is a new card: no example answer stays behind from the older one. */}
        {reviewed && state !== "error" && (
          <FeedbackCard key={reviewed.prompt} {...reviewed} older={older} task={task} consent={consent === true} pose={pose} />
        )}
        {/* With something missing this button is in the bar at the bottom. */}
        {reviewed && state !== "error" && !older && !missing && (
          <button type="button" className="btn btn-sec" onClick={adjust}>
            Pas je prompt aan
          </button>
        )}
      </div>

      {tried ? (
        <details className="card !py-2 open:!pb-4">
          <summary className="cursor-pointer py-2 font-extrabold">Voorbeeld bekijken</summary>
          <Rich text={examplePrompt} />
          {!hasBlank(task) && hasBlank(examplePrompt) && blankHint}
        </details>
      ) : showExample ? (
        <div ref={exampleRef} className="quote scroll-mb-4">
          <p className="eyebrow">Voorbeeld</p>
          <Rich text={examplePrompt} />
          {!hasBlank(task) && hasBlank(examplePrompt) && blankHint}
        </div>
      ) : (
        <button type="button" className="textlink" onClick={() => setShowExample(true)}>
          Laat een voorbeeld zien
        </button>
      )}

      {example && (
        <details className="card !py-2 open:!pb-4">
          <summary className="cursor-pointer py-2 font-extrabold">Extra: probeer het in je eigen AI</summary>
          <div className="mt-3 flex flex-col gap-3">
            <p className="text-sm">{curlyQuotes(turn.intro)}</p>
            {prompt.trim() && <CopyButton text={prompt} label="Kopieer mijn prompt" what="je prompt" />}
            <CopyButton text={turn.prompt} label="Kopieer voorbeeld" what="het voorbeeld" />
            {turn.then && (
              <>
                <p className="text-sm">{curlyQuotes(turn.then.text)}</p>
                {turn.then.prompt && (
                  <>
                    <Rich text={turn.then.prompt} className="quote" />
                    {!hasBlank(task) && !hasBlank(turn.prompt) && hasBlank(turn.then.prompt) && blankHint}
                    <CopyButton text={turn.then.prompt} label="Kopieer vervolgvraag" what="de vervolgvraag" />
                  </>
                )}
              </>
            )}
          </div>
        </details>
      )}

      <div className="flex-1" />
      {tried && (
        <div className="sticky bottom-0 -mx-5 bg-bg px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <MoreBelow />
          <div className="flex flex-col gap-2">
            {/* Something is missing: changing the prompt comes first, going on stays possible. */}
            {missing && !older && !editing && state !== "error" && (
              <button type="button" className="btn" onClick={adjust}>
                Pas je prompt aan
              </button>
            )}
            <button type="button" className={`btn ${unchecked || missing ? "btn-sec" : ""}`} onClick={done}>
              Verder
            </button>
          </div>
        </div>
      )}
      {asking && (
        <ConsentSheet
          onClose={() => setAsking(false)}
          onChoice={(yes) => {
            setAsking(false);
            account.updateSettings({ consent: yes });
            void review(yes);
          }}
        />
      )}
    </main>
  );
}

/** What the robot does while the coach reads and after. */
function coachSays(state: "idle" | "busy" | "error", feedback: CoachFeedback | null, typed: number): [Pose, string] {
  if (state === "busy") return ["think", pickLine(mascotLines.reading, typed)];
  if (state === "error") return ["oops", pickLine(mascotLines.failed, typed)];
  if (!feedback) return ["idle", mascotLines.typing[0]];
  if (feedback.summary.includes(ALL_THERE)) return ["proud", pickLine(mascotLines.strong, typed)];
  // Encouraging headings ("Goed begin", "Goede opzet", "Bijna") get the friendly face; the rest keep the thinking one.
  const encouraging = /^(Goed begin|Goede opzet|Bijna)/.test(feedback.summary);
  return [encouraging ? "idle" : "think", pickLine(mascotLines.improve, typed)];
}

function SaveProgress() {
  const { progress, goal, today } = useDevice();
  const minutes = goal ? goalProgress(today, goal, localDay()) : null;
  return (
    <main className="flex min-h-dvh flex-col overflow-x-clip px-5 pt-8 pb-6 text-center short:pt-4">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-5">
        <div className="halo bounce">
          <MascotSays layout="column" pose="carry" line="Ik bewaar het voor je!" size="h-40 w-40 short:h-28 short:w-28" />
        </div>
        <h1 className="text-2xl">Bewaar je voortgang</h1>
        <p>Je eerste les zit erop. Met een gratis account raak je dit niet kwijt en speel je verder.</p>
        <div className="grid w-full grid-cols-2 gap-3">
          <div className="card flex flex-col items-center">
            <strong className="font-display text-lg font-semibold">{progress.xp} XP</strong>
            <small className="text-sm font-bold text-ink-muted">verdiend</small>
          </div>
          <div className="card flex flex-col items-center">
            <strong className="flex items-center gap-2 font-display text-lg font-semibold">
              <Flame size={22} />
              {progress.streak} {progress.streak === 1 ? "dag" : "dagen"}
            </strong>
            <small className="text-sm font-bold text-ink-muted">reeks</small>
          </div>
        </div>
        {minutes?.done && <p className="font-extrabold">Dagdoel gehaald ✓</p>}
      </div>
      <Link href="/aanmelden" className="btn">
        Account maken
      </Link>
      <Link href="/" className="textlink">
        Nu niet
      </Link>
    </main>
  );
}

function CopyButton({ text, label, what }: { text: string; label: string; what: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      // Stays, with the text to select: not every example is on the screen.
      setStatus("failed");
      return;
    }
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <>
      <button type="button" className="btn btn-sec" onClick={copy}>
        {status === "copied" ? "Gekopieerd ✓" : status === "failed" ? `Kopiëren lukt niet, selecteer ${what}` : label}
      </button>
      {status === "failed" && <p className="quote text-sm whitespace-pre-wrap select-all">{text}</p>}
    </>
  );
}
