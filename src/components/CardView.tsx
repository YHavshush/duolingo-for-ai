import type { Card, MockScreen, Persona } from "@/content/types";
import { Rich } from "./ui";

export function CardView({ card, persona }: { card: Card; persona: Persona }) {
  return (
    <div className="flex flex-col gap-4">
      {card.screen && <ScreenDrawing screen={card.screen} />}
      {card.text[persona] && <Rich text={card.text[persona]} className="card text-lg" />}
      {card.asOf && <p className="text-sm text-ink-muted">Stand: {card.asOf}</p>}
    </div>
  );
}

/** The generic assistant screen with numbered call-outs. */
function ScreenDrawing({ screen }: { screen: MockScreen }) {
  const mark = (n: number) => (
    <span className="inline-grid h-6 w-6 flex-none place-items-center rounded-full bg-accent text-xs font-extrabold text-on-accent">
      {n}
    </span>
  );
  return (
    <figure className="flex flex-col gap-3">
      <div className="flex h-56 gap-2 rounded-lg border-4 border-border bg-bg p-2 text-sm font-bold" aria-hidden="true">
        <div className="flex w-32 flex-none flex-col gap-2 rounded-md bg-surface-2 p-2">
          {screen.sidebar.map((item, i) => (
            <span key={item} className="flex items-center gap-1 leading-tight">
              {i === screen.sidebar.length - 1 && mark(4)}
              {item}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <span className="flex items-center gap-1">
            {screen.modelPicker} ▾ {mark(3)}
          </span>
          <span className="flex items-center gap-1 rounded-full border-2 border-border bg-surface px-2 py-2">
            + {mark(2)}
            <span className="min-w-0 flex-1 truncate text-ink-muted">Typ…</span>
            {mark(1)}
          </span>
        </div>
      </div>
      <ol className="flex flex-col gap-1">
        {screen.callouts.map((text, i) => (
          <li key={text} className="flex items-center gap-2">
            {mark(i + 1)} {text}
          </li>
        ))}
      </ol>
      <figcaption className="text-sm text-ink-muted">{screen.caption}</figcaption>
    </figure>
  );
}
