"use client";

import type { HotspotId, TapPuzzle } from "@/content/types";
import { Picked } from "../ui";
import type { PuzzleViewProps } from "./types";

/** What each element looks like on the mock screen. */
const faces: Record<Exclude<HotspotId, "history-item">, string> = {
  "new-chat": "Nieuwe chat",
  history: "Eerdere gesprekken",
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

  const mark = (id: string) =>
    checked && (id === puzzle.correctId || id === chosen) && <Picked ok={id === puzzle.correctId} />;

  const spot = (id: HotspotId, extra = "") => {
    const option = puzzle.options.find((o) => o.id === id);
    const face = id === "history-item" ? puzzle.historyTitle : faces[id];
    const base = `min-h-12 min-w-12 rounded-sm px-3 text-sm font-extrabold ${extra}`;
    if (!option) {
      // The same border as a button, so that the texts line up.
      return <span className={`${base} grid place-items-center border-2 border-transparent text-ink-muted`} aria-hidden="true">{face}</span>;
    }
    return (
      <button
        type="button"
        className={`${base} relative cursor-pointer border-2 ${lookOf(id)}`}
        disabled={checked}
        aria-pressed={chosen === id}
        aria-label={option.text}
        data-right={checked && id === puzzle.correctId ? "" : undefined}
        data-wrong={checked && chosen === id && id !== puzzle.correctId ? "" : undefined}
        onClick={() => onAnswer({ type: "waar-tik-je", choiceId: id })}
      >
        {face}
        {mark(id)}
      </button>
    );
  };

  const composer = (
    <div className="flex items-center gap-1">
      {spot("attach", "text-xl")}
      {/* Always tappable, so the text field is a real choice even when it is not listed. */}
      <button
        type="button"
        className={`relative flex min-h-12 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full border-2 px-1 text-sm text-ink-muted ${lookOf("input")}`}
        disabled={checked}
        aria-pressed={chosen === "input"}
        aria-label="Tekstvak"
        data-right={checked && puzzle.correctId === "input" ? "" : undefined}
        data-wrong={checked && chosen === "input" && puzzle.correctId !== "input" ? "" : undefined}
        onClick={() => onAnswer({ type: "waar-tik-je", choiceId: "input" })}
      >
        Typ…
        {mark("input")}
      </button>
      {spot("send", "text-xl")}
    </div>
  );

  if (puzzle.screen === "phone") {
    return (
      <div className="mx-auto flex h-96 short:h-80 w-full max-w-72 flex-col rounded-lg border-4 border-border bg-bg p-3">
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
    <div className="flex min-h-96 short:min-h-80 gap-1.5 rounded-lg border-4 border-border bg-bg p-1.5">
      <div className="flex w-35 flex-none flex-col gap-2 rounded-md bg-surface-2 p-1.5 leading-tight">
        {spot("new-chat", "text-left !px-2")}
        {spot("history", "text-left !px-2")}
        {spot("history-item", "text-left !px-1.5")}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex justify-start">{spot("model-picker")}</div>
        <div className="flex flex-1 flex-col justify-center gap-2" aria-hidden="true">
          <span className="h-8 w-3/4 self-end rounded-md bg-accent-soft" />
          <span className="h-12 w-5/6 rounded-md bg-surface-2" />
        </div>
        {composer}
      </div>
    </div>
  );
}
