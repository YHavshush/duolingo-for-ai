"use client";

import Link from "next/link";
import posthog from "posthog-js";
import { useState } from "react";
import type { Level, Persona } from "@/content/types";
import type { CoachFeedback } from "@/lib/coach";
import { useAccount } from "./AccountProvider";
import { Rich } from "./ui";

/** "Jouw beurt": write your own prompt, get feedback, copy it to your assistant. */
export function YourTurnScreen({ level, persona }: { level: Level; persona: Persona }) {
  const account = useAccount();
  const turn = level.yourTurn[persona];
  const [prompt, setPrompt] = useState("");
  const [feedback, setFeedback] = useState<CoachFeedback | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");

  async function review() {
    setState("busy");
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ levelId: level.id, persona, prompt }),
      });
      if (!response.ok) throw new Error(`Coach answered ${response.status}`);
      setFeedback((await response.json()) as CoachFeedback);
      setState("idle");
    } catch {
      posthog.capture("prompt_review_failed", { level_id: level.id, persona });
      setState("error");
    }
  }

  function copied(source: "example" | "own" | "follow_up") {
    posthog.capture("prompt_copied", { level_id: level.id, persona, source });
  }

  return (
    <main className="flex min-h-dvh flex-col gap-4 px-5 pt-6 pb-6">
      <p className="eyebrow">Jouw beurt</p>
      <h1 className="text-xl">Probeer het zelf</h1>
      <p>{turn.intro}</p>

      <div className="quote flex flex-col gap-2">
        <p className="eyebrow">Voorbeeld</p>
        <Rich text={turn.prompt} />
        <CopyButton text={turn.prompt} label="Kopieer voorbeeld" onCopied={() => copied("example")} />
      </div>

      <label className="field">
        Schrijf hier je eigen prompt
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
      <button type="button" className="btn" disabled={!prompt.trim() || state === "busy"} onClick={review}>
        {state === "busy" ? "Even kijken…" : "Check mijn prompt"}
      </button>
      {state === "error" && (
        <p role="alert" className="card text-sm">
          Feedback ophalen lukt nu niet. Probeer het zo nog eens.
        </p>
      )}

      {feedback && (
        <section className="card flex flex-col gap-3" aria-live="polite">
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

      <CopyButton text={prompt} label="Kopieer" disabled={!prompt.trim()} onCopied={() => copied("own")} />

      {turn.then && (
        <div className="quote flex flex-col gap-2">
          <p>{turn.then.text}</p>
          {turn.then.prompt && (
            <>
              <Rich text={turn.then.prompt} />
              <CopyButton text={turn.then.prompt} label="Kopieer vervolgvraag" onCopied={() => copied("follow_up")} />
            </>
          )}
        </div>
      )}

      <div className="flex-1" />
      {account.status === "guest" ? (
        <>
          <Link href="/aanmelden" className="btn">
            Account maken en voortgang bewaren
          </Link>
          <Link href="/" className="textlink">
            Later
          </Link>
        </>
      ) : (
        <Link href="/" className="btn btn-sec">
          Terug naar het pad
        </Link>
      )}
    </main>
  );
}

function CopyButton({
  text,
  label,
  disabled,
  onCopied,
}: {
  text: string;
  label: string;
  disabled?: boolean;
  onCopied: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      onCopied();
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <button type="button" className="btn btn-sec" disabled={disabled} onClick={copy}>
      {status === "copied" ? "Gekopieerd ✓" : status === "failed" ? "Kopiëren lukt niet, selecteer de tekst" : label}
    </button>
  );
}
