"use client";

import { useEffect, useRef, useState } from "react";
import type { CoachFeedback } from "@/lib/coach";
import { marks, shownQuote } from "@/lib/coach/quote";
import { curlyQuotes, shortQuote } from "@/lib/text";
import { Mascot, type Pose } from "./Mascot";
import { Rich, unbroken } from "./ui";

/** The route adds `canAnswer` when the model may be asked for an example answer. */
export type Reviewed = { feedback: CoachFeedback & { canAnswer?: boolean }; prompt: string };

/** Parts whose label reads well after "Je". */
const OWN = new Set(["taak", "context", "doel", "lezer", "toon", "vorm", "voorbeeld"]);

/** The learner's own prompt with each part marked in its colour, and a line per part. */
export function FeedbackCard({
  feedback,
  prompt,
  task,
  consent,
  pose,
  older,
}: Reviewed & { task: string; consent: boolean; pose: Pose; older: boolean }) {
  const { parts } = feedback;
  // Whole sentences are how you write, not a piece of the prompt to point at.
  const found = parts.filter((p) => p.found && p.id !== "zin");
  const missing = parts.filter((p) => !p.found);
  const pieces = marks(prompt, found);
  // The simple check's note sits under the task, where it is seen first; the heading may already say it.
  const note = feedback.simple
    ? feedback.summary.includes("bij de opdracht past")
      ? "Ik let alleen op vaste woorden, dus een kleur kan er weleens naast zitten."
      : "Ik let alleen op vaste woorden. Kijk zelf of je prompt bij de opdracht past."
    : null;

  return (
    <section className="card rise flex flex-col gap-3" aria-live="polite">
      {older && <p className="eyebrow">Over je vorige versie</p>}
      <div className="flex items-center gap-3">
        <Mascot pose={pose} className="h-16 w-16 flex-none" decorative />
        {/* Without kerning: the space after a full stop all but disappeared. */}
        <h2 className="text-lg [font-kerning:none]">{unbroken(feedback.summary)}</h2>
      </div>
      {/* The task itself has scrolled away by now, and the verdict asks about it. */}
      <p className="text-sm text-ink-muted">
        <strong>Opdracht:</strong> {unbroken(curlyQuotes(task))}
      </p>
      {note && <p className="text-sm text-ink-muted">{note}</p>}
      <p className="quote whitespace-pre-line leading-loose wrap-anywhere">
        {pieces.map(({ text, id }, i) =>
          id ? (
            <mark key={i} className={`mark part-${id}`} title={parts.find((p) => p.id === id)?.label}>
              {text}
            </mark>
          ) : (
            text
          ),
        )}
      </p>
      {found.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Zit erin">
          {found.map((part) => (
            <li key={part.id} className={`part-${part.id} flex gap-2`}>
              {/* A colour only when it is in the prompt above. */}
              {pieces.some((m) => m.id === part.id) ? (
                <span className="swatch" aria-hidden="true" />
              ) : (
                <span aria-hidden="true" className="w-3.5 flex-none font-extrabold text-success-ink">
                  ✓
                </span>
              )}
              <span className="min-w-0">
                <strong>{OWN.has(part.id) ? `Je ${part.label.toLowerCase()}` : part.label}:</strong>{" "}
                {part.quote ? `“${shortQuote(shownQuote(pieces, part) ?? part.quote)}”` : "zit erin."}
              </span>
            </li>
          ))}
        </ul>
      )}
      {missing.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label={feedback.simple ? "Nog niet gezien" : "Nog toevoegen"}>
          {missing.map((part) => (
            <li key={part.id} className="flex gap-2">
              <span aria-hidden="true" className="w-3.5 flex-none text-center text-ink-muted">
                ○
              </span>
              <span>
                <strong>{feedback.simple ? part.label : `${part.label}:`}</strong>
                {feedback.simple ? " zie ik nog niet" : " nog niet in je prompt"}
                <span className="block text-sm">{unbroken(part.tip ?? "")}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {feedback.warnings.map((w) => (
        <p key={w} className="quote text-sm">
          {w}
        </p>
      ))}
      {consent && feedback.canAnswer && <ExampleAnswer prompt={prompt} />}
    </section>
  );
}

/** "Wat levert het op?": runs the prompt on the model, only when asked. */
function ExampleAnswer({ prompt }: { prompt: string }) {
  const [answer, setAnswer] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const box = useRef<HTMLDivElement>(null);

  // It arrives under the button, out of sight: bring its start into view.
  useEffect(() => {
    if (answer) box.current?.scrollIntoView({ block: "start" });
  }, [answer]);

  async function ask() {
    setState("busy");
    try {
      const response = await fetch("/api/coach/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, aiConsent: true }),
      });
      if (!response.ok) throw new Error(`Answer route answered ${response.status}`);
      setAnswer(((await response.json()) as { answer: string }).answer);
      setState("idle");
    } catch {
      setState("error");
    }
  }

  if (answer) {
    return (
      <div ref={box} className="quote ai-answer flex scroll-mt-2 flex-col gap-1">
        <p className="eyebrow">Voorbeeld van een AI-antwoord</p>
        <Rich text={answer} />
        <p className="mt-2 text-sm text-ink-muted">Gemaakt door Gemma via Cloudflare. Het kan fouten bevatten.</p>
      </div>
    );
  }
  return (
    <>
      <button type="button" className="btn btn-sec" disabled={state === "busy"} onClick={() => void ask()}>
        {state === "busy" ? "De AI is bezig…" : "Laat zien wat de AI antwoordt"}
      </button>
      {state === "error" && (
        <p role="alert" className="text-sm">
          Een antwoord ophalen lukt nu niet. Probeer het zo nog eens.
        </p>
      )}
    </>
  );
}
