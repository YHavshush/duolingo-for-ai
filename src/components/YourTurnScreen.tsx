"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { TASKS } from "@/content/tasks";
import type { Level, Persona } from "@/content/types";
import type { CoachFeedback } from "@/lib/coach";
import { useDevice } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { ConsentSheet } from "./ConsentSheet";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import type { Pose } from "./Mascot";
import { Rich } from "./ui";

/** A blank like [onderwerp] that the learner fills in. */
const hasBlank = (text = "") => /\[[^\]\n]+\]/.test(text);

/** "Jouw beurt": one step (write a prompt, get feedback); the rest is optional. */
export function YourTurnScreen({ level, persona }: { level: Level; persona: Persona }) {
  const account = useAccount();
  const router = useRouter();
  const { consent } = useDevice();
  const turn = level.yourTurn[persona];
  const [prompt, setPrompt] = useState("");
  const [feedback, setFeedback] = useState<CoachFeedback | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [asking, setAsking] = useState(false);
  const [tried, setTried] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [saving, setSaving] = useState(false);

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
      setFeedback((await response.json()) as CoachFeedback);
      setState("idle");
    } catch {
      setState("error");
    }
    setTried(true);
  }

  function done() {
    // A guest has just finished a first lesson: the moment to offer an account.
    if (account.status === "guest") {
      setSaving(true);
      window.scrollTo(0, 0);
    } else router.push("/");
  }

  if (saving) return <SaveProgress />;

  const example = showExample || tried;
  const task = TASKS[level.id][persona];
  const [pose, line] = coachSays(state, feedback, prompt.length);
  const blankHint = <p className="text-sm font-bold">Vul zelf in wat tussen [haakjes] staat.</p>;

  return (
    <main className="flex min-h-dvh flex-col gap-4 px-5 pt-6 pb-6">
      <p className="eyebrow">Jouw beurt</p>
      <h1 className="text-xl">Schrijf zelf een prompt voor deze opdracht</h1>
      <p className="card text-lg">{task}</p>
      {hasBlank(task) && blankHint}

      <label className="field">
        Jouw prompt
        <textarea
          className="input"
          rows={6}
          maxLength={4000}
          value={prompt}
          placeholder="Typ je prompt…"
          onChange={(e) => {
            setPrompt(e.target.value);
            setFeedback(null);
          }}
        />
      </label>
      <p className="text-sm text-ink-muted">
        {consent === false
          ? "De app kijkt zelf naar je tekst; er gaat niets naar een AI-dienst."
          : "Typ geen namen of andere persoonsgegevens."}
      </p>
      <button
        type="button"
        className={feedback ? "btn btn-sec" : "btn"}
        disabled={!prompt.trim() || state === "busy"}
        onClick={() => (consent === null ? setAsking(true) : void review(consent))}
      >
        {state === "busy" ? "Even kijken…" : "Check mijn prompt"}
      </button>
      <div role="status">
        <MascotSays pose={pose} line={line} />
      </div>
      {state === "error" && (
        <p role="alert" className="card text-sm">
          Feedback ophalen lukt nu niet. Probeer het zo nog eens.
        </p>
      )}

      {feedback && (
        <section className="card rise flex flex-col gap-3" aria-live="polite">
          <h2 className="text-lg">{feedback.summary}</h2>
          <ul className="flex flex-col gap-2">
            {feedback.parts.map((part) => (
              <li key={part.id} className="flex gap-2">
                <span aria-hidden="true" className={part.found ? "text-success-ink" : "text-ink-muted"}>
                  {part.found ? "✓" : "○"}
                </span>
                <span>
                  <strong>{part.label}</strong>
                  <span className="sr-only">{part.found ? " zit erin" : " ontbreekt"}</span>
                  {part.tip && <span className="block text-sm">{part.tip}</span>}
                </span>
              </li>
            ))}
          </ul>
          {feedback.warnings.map((w) => (
            <p key={w} className="quote text-sm">
              {w}
            </p>
          ))}
        </section>
      )}

      {example ? (
        <div className="quote">
          <p className="eyebrow">Voorbeeld</p>
          <Rich text={turn.prompt} />
          {!hasBlank(task) && hasBlank(turn.prompt) && blankHint}
        </div>
      ) : (
        <button type="button" className="textlink" onClick={() => setShowExample(true)}>
          Laat een voorbeeld zien
        </button>
      )}

      <div className="flex-1" />
      {tried ? (
        <button type="button" className="btn" onClick={done}>
          Klaar
        </button>
      ) : (
        <button type="button" className="textlink" onClick={done}>
          Overslaan
        </button>
      )}

      {example && (
        <details className="card">
          <summary className="cursor-pointer py-1 font-extrabold">Extra: probeer het in je eigen AI</summary>
          <div className="mt-3 flex flex-col gap-3">
            <p className="text-sm">{turn.intro}</p>
            {prompt.trim() && <CopyButton text={prompt} label="Kopieer mijn prompt" />}
            <CopyButton text={turn.prompt} label="Kopieer voorbeeld" />
            {turn.then && (
              <>
                <p className="text-sm">{turn.then.text}</p>
                {turn.then.prompt && (
                  <>
                    <Rich text={turn.then.prompt} className="quote" />
                    {!hasBlank(task) && !hasBlank(turn.prompt) && hasBlank(turn.then.prompt) && blankHint}
                    <CopyButton text={turn.then.prompt} label="Kopieer vervolgvraag" />
                  </>
                )}
              </>
            )}
          </div>
        </details>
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
  return feedback.parts.every((p) => p.found)
    ? ["proud", pickLine(mascotLines.strong, typed)]
    : ["think", pickLine(mascotLines.improve, typed)];
}

function SaveProgress() {
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-8 pb-6 text-center">
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <div className="halo bounce">
          <MascotSays layout="column" pose="carry" line="Ik bewaar het voor je!" size="h-40 w-40" />
        </div>
        <h1 className="text-2xl">Bewaar je voortgang</h1>
        <p>Je eerste les zit erop. Met een gratis account raak je je XP en reeks niet kwijt en speel je verder.</p>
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

function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <button type="button" className="btn btn-sec" onClick={copy}>
      {status === "copied" ? "Gekopieerd ✓" : status === "failed" ? "Kopiëren lukt niet, selecteer de tekst" : label}
    </button>
  );
}
