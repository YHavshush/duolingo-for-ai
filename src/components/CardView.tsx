import type { Card, Example, Exchange, MockScreen, Persona } from "@/content/types";
import { cardHeading } from "@/lib/cards";
import { splitTable } from "@/lib/text";
import { KeepIcon } from "./KeepIcon";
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
  if (card.tiles) return <TileCard card={card} persona={persona} />;
  if (card.example) return <ExampleCard example={card.example[persona]} text={card.text[persona]} />;
  const { heading, body } = cardHeading(text ?? card.text[persona]);
  // A table is the picture: the robot would push it off a phone.
  const table = splitTable(body) !== null;
  return (
    <div className="rise flex flex-col gap-4">
      {!card.screen && !table && (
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
          <Rich text={body} className={`in-colour ${table ? "" : "text-lg"}`} />
          {card.asOf && <p className="text-xs text-ink-muted">Gecontroleerd: {checkedMonth(card.asOf)}</p>}
        </div>
      )}
    </div>
  );
}
/** A heading and a few points to look at, instead of a paragraph to get through. */
function TileCard({ card, persona }: { card: Card; persona: Persona }) {
  const { heading, body } = cardHeading(card.text[persona]);
  return (
    <div className="rise flex flex-col gap-3 short:gap-2">
      <div>
        <h1 className="text-2xl short:text-xl">{heading}</h1>
        {body && <Rich text={body} className="in-colour text-lg short:text-base" />}
      </div>
      <ul className="flex flex-col gap-3 short:gap-2">
        {card.tiles!.map(({ icon, title, text }) => (
          <li key={title} className="flex items-center gap-3 rounded-md bg-surface-2 px-3 py-3 short:py-1.5">
            {icon && (
              <span className="chip chip-accent bg-surface">
                <KeepIcon name={icon} className="h-6 w-6" />
              </span>
            )}
            <span className="min-w-0">
              <span className="block leading-snug font-extrabold">{title}</span>
              {text && <Rich text={text} className="in-colour leading-snug short:text-base" />}
            </span>
          </li>
        ))}
      </ul>
      {card.foot && <Rich text={card.foot} className="in-colour text-lg short:text-base" />}
      {card.asOf && <p className="text-xs text-ink-muted">Gecontroleerd: {checkedMonth(card.asOf)}</p>}
    </div>
  );
}

/** A short chat first: the learner sees what the level is about before reading a word on it. */
function ExampleCard({ example, text }: { example: Example; text: string }) {
  const { part = "taak", title = "Zie je het verschil?", talk } = example;
  return (
    <div className={`rise part-${part} flex flex-col gap-5 short:gap-2`}>
      <div>
        <p className="eyebrow">Voorbeeld</p>
        <h1 className="text-2xl short:text-lg">{title}</h1>
      </div>
      {talk.map((exchange) => (
        <ExchangeCard key={exchange.label} {...exchange} />
      ))}
      <Explained text={text} className="text-lg whitespace-pre-line short:text-base [&_span]:font-extrabold" />
    </div>
  );
}

function ExchangeCard({ label, ask, answer, good }: Exchange) {
  return (
    <section className={`card flex flex-col gap-2 short:gap-1 short:!px-2.5 short:!py-1.5 ${good ? "example-good rise delay-2" : ""}`}>
      <h2 className="text-sm">{label}</h2>
      <p className="talk talk-ask short:text-base">
        <span className="sr-only">Jij: </span>
        <Marked text={ask} />
      </p>
      <p className="talk talk-answer short:text-base">
        <span className="sr-only">Assistent: </span>
        <Marked text={answer} />
      </p>
    </section>
  );
}

/** The words in ** ** get the colour of the example's part. */
function Marked({ text }: { text: string }) {
  return text.split(/\*\*([^*]+)\*\*/g).map((piece, i) =>
    i % 2 ? (
      <span key={i} className="mark">
        {piece}
      </span>
    ) : (
      piece
    ),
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
      <h1 className="text-xl">Zo ziet zo’n scherm eruit</h1>
      <div className="flex h-56 gap-2 rounded-lg border-4 border-border bg-bg p-2 text-sm font-bold" aria-hidden="true">
        <div className="flex w-32 flex-none flex-col gap-2 rounded-md bg-surface-2 p-2">
          {screen.sidebar.map((item, i) => (
            <span key={item} className="flex items-center gap-1 leading-tight">
              {mark(i + 1)}
              {item}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <span className="flex items-center gap-1">
            {screen.modelPicker} ▾ {mark(3)}
          </span>
          <span className="flex items-center gap-1 rounded-full border-2 border-border bg-surface px-2 py-2">
            + {mark(4)}
            {/* The mark stands by the text box it names, not at the far end where a send button sits. */}
            <span className="min-w-0 truncate text-ink-muted">Typ…</span>
            {mark(5)}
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
