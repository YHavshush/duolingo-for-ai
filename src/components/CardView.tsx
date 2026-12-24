import type { Card, Example, MockScreen, Persona } from "@/content/types";
import { cardHeading } from "@/lib/cards";
import { MascotSays } from "./MascotSays";
import { mascotLines, pickLine } from "./mascotLines";
import type { Pose } from "./Mascot";
import { Explained, Rich } from "./ui";

// No "think" pose here: its worried face reads as something being wrong.
const poses: Pose[] = ["wave", "proud", "carry"];
const months = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

/** "23-12-2026" as "december 2026". */
function checkedMonth(asOf: string) {
  const [, month, year] = asOf.split("-").map(Number);
  return `${months[month - 1]} ${year}`;
}

/** One explanation: the robot introduces it, then a heading and a short text. */
export function CardView({
  card,
  persona,
  text,
  turn,
  title,
}: {
  card: Card;
  persona: Persona;
  text?: string;
  turn: number;
  /** Heading for a card that has none of its own. */
  title: string;
}) {
  if (card.example) return <ExampleCard example={card.example[persona]} text={card.text[persona]} />;
  const { heading, body } = cardHeading(text ?? card.text[persona]);
  return (
    <div className="rise flex flex-col gap-4">
      {!card.screen && (
        <MascotSays
          layout="column"
          pose={poses[turn % poses.length]}
          line={pickLine(mascotLines.explain, turn)}
          size="h-36 w-36 short:h-24 short:w-24"
        />
      )}
      {card.screen && <ScreenDrawing screen={card.screen} />}
      {body && (
        <div className="card flex flex-col gap-2">
          {heading ? <h2 className="text-xl">{heading}</h2> : <p className="eyebrow">{title}</p>}
          <Rich text={body} className="text-lg" />
          {card.asOf && <p className="text-xs text-ink-muted">Gecontroleerd: {checkedMonth(card.asOf)}</p>}
        </div>
      )}
    </div>
  );
}
/** The same question twice: the learner sees what the difference does before reading a word about it. */
function ExampleCard({ example, text }: { example: Example; text: string }) {
  const { part, question, without, with: better } = example;
  return (
    <div className={`rise part-${part} flex flex-col gap-4 short:gap-2`}>
      <div>
        <p className="eyebrow">Voorbeeld</p>
        <h1 className="text-2xl short:text-lg">Zie je het verschil?</h1>
      </div>
      <Exchange label={without.label} ask={`${question}.`} answer={without.answer} />
      <Exchange
        label={better.label}
        ask={
          <>
            {question} <span className="mark">{better.added}</span>
          </>
        }
        answer={better.answer}
        good
      />
      <Explained text={text} className="text-lg short:text-sm" />
    </div>
  );
}

function Exchange({ label, ask, answer, good }: { label: string; ask: React.ReactNode; answer: string; good?: boolean }) {
  return (
    <section className={`card flex flex-col gap-2 short:gap-1 short:!px-2.5 short:!py-1.5 ${good ? "example-good rise delay-2" : ""}`}>
      <h2 className="text-sm">{label}</h2>
      <p className="talk talk-ask short:text-sm">
        <span className="sr-only">Jij: </span>
        {ask}
      </p>
      <p className="talk talk-answer short:text-sm">
        <span className="sr-only">Assistent: </span>
        {answer}
      </p>
    </section>
  );
}

/** Closes the lesson: what to keep, for everyone, also for who had it all right and skipped each "Waarom". */
export function RememberScreen({ points, onNext }: { points: string[]; onNext: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-6 pb-6">
      <div className="rise my-auto flex flex-col gap-4 short:gap-3">
        <MascotSays pose="proud" as="h1" line="Dit onthoud je" size="h-24 w-24 short:h-16 short:w-16" />
        <ul className="flex flex-col gap-3 short:gap-2">
          {points.map((point) => (
            <li key={point} className="card flex items-start gap-3">
              <span className="sheet-mark bg-success text-on-success" aria-hidden="true">
                ✓
              </span>
              <Explained text={point} className="text-lg short:text-base" />
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="btn mt-6" onClick={onNext}>
        Verder
      </button>
    </main>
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
