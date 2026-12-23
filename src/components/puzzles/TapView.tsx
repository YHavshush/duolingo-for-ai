"use client";

import type { HotspotId, TapPuzzle } from "@/content/types";
import type { PuzzleViewProps } from "./types";

/** What each element looks like on the mock screen. */
const faces: Record<HotspotId, string> = {
  "new-chat": "✎ Nieuwe chat",
  history: "Eerdere gesprekken",
  "history-item": "Project Noord",
  attach: "+",
  "model-picker": "Snel ▾",
  send: "↑",
  menu: "☰",
};

/** waar-tik-je: a drawing of a generic assistant; the learner taps an element. */
export function TapView({ puzzle, answer, checked, onAnswer }: PuzzleViewProps<TapPuzzle>) {
  const chosen = answer && "choiceId" in answer ? answer.choiceId : null;

  const lookOf = (id: string) =>
    checked && id === puzzle.correctId
      ? "border-success bg-success-soft"
      : checked && chosen === id
        ? "border-error bg-error-soft"
        : chosen === id
          ? "border-accent bg-accent-soft"
          : "border-border bg-surface";

  const spot = (id: HotspotId, extra = "") => {
    const option = puzzle.options.find((o) => o.id === id);
    const base = `min-h-12 min-w-12 rounded-sm px-3 text-sm font-extrabold ${extra}`;
    if (!option) {
      return <span className={`${base} grid place-items-center text-ink-muted`} aria-hidden="true">{faces[id]}</span>;
    }
    return (
      <button
        type="button"
        className={`${base} cursor-pointer border-2 ${lookOf(id)}`}
        disabled={checked}
        aria-pressed={chosen === id}
        aria-label={option.text}
        onClick={() => onAnswer({ type: "waar-tik-je", choiceId: id })}
      >
        {faces[id]}
      </button>
    );
  };

  const composer = (
    <div className="flex items-center gap-1">
      {spot("attach", "text-xl")}
      {/* Always tappable, so the text field is a real choice even when it is not listed. */}
      <button
        type="button"
        className={`flex min-h-12 min-w-0 flex-1 cursor-pointer items-center rounded-full border-2 px-2 text-sm text-ink-muted ${lookOf("input")}`}
        disabled={checked}
        aria-pressed={chosen === "input"}
        aria-label="Tekstvak"
        onClick={() => onAnswer({ type: "waar-tik-je", choiceId: "input" })}
      >
        Typ…
      </button>
      {spot("send", "text-xl")}
    </div>
  );

  if (puzzle.screen === "phone") {
    return (
      <div className="mx-auto flex h-96 w-full max-w-72 flex-col rounded-lg border-4 border-border bg-bg p-3">
        <div className="flex items-center justify-between gap-2">
          {spot("menu", "text-xl")}
          {spot("model-picker")}
          <span className="w-12" />
        </div>
        <div className="flex-1" />
        {composer}
      </div>
    );
  }

  return (
    <div className="flex min-h-80 gap-2 rounded-lg border-4 border-border bg-bg p-2">
      <div className="flex w-32 flex-none flex-col gap-2 rounded-md bg-surface-2 p-2">
        {spot("new-chat", "text-left")}
        {spot("history", "text-left text-xs")}
        {spot("history-item", "text-left")}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex justify-start">{spot("model-picker")}</div>
        <div className="flex-1" />
        {composer}
      </div>
    </div>
  );
}
