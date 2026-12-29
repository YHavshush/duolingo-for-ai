import { Fragment, type ReactNode } from "react";
import { unquoteList } from "@/lib/game";
import { splitTable } from "@/lib/text";

const PARTS = ["taak", "context", "vorm", "resultaat", "lezer", "toon", "voorbeeld"];

/** An explanation in plain text: the words in ** ** stand out by colour, a building block in its own colour. */
export function Explained({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={className}>
      {text.split(/\*\*([^*]+)\*\*/g).map((part, i) => {
        if (i % 2 === 0) return part;
        const own = PARTS.find((p) => p === part.toLowerCase());
        return (
          <span key={i} className={own ? `part-${own} mark` : "text-accent-ink"}>
            {part}
          </span>
        );
      })}
    </p>
  );
}

/** Light markdown from the content: **bold**, *italic*, `quoted`, "- " lists and newlines, and a table. */
export function Rich({ text, className = "" }: { text: string; className?: string }) {
  const split = splitTable(text);
  if (split) {
    return (
      <>
        {split.before && <Rich text={split.before} className={className} />}
        <Table {...split.table} className={className} />
        {split.after && <Rich text={split.after} className={className} />}
      </>
    );
  }
  const lines = unquoteList(text).split("\n").map((line) => ({ line, item: /^(["“]?)(?:- |• )(.*)$/.exec(line) }));
  return (
    <p className={`whitespace-pre-line ${className}`}>
      {lines.map(({ line, item }, i) =>
        item ? (
          // The second line of an item starts under its text, not under the bullet.
          <span key={i} className="flex gap-1.5">
            <span>{item[1]}•</span>
            <span className="min-w-0">{inline(item[2])}</span>
          </span>
        ) : (
          <Fragment key={i}>
            {inline(line)}
            {i < lines.length - 1 && !(line && lines[i + 1].item) && "\n"}
          </Fragment>
        ),
      )}
    </p>
  );
}

function Table({ head, rows, className }: { head: string[]; rows: string[][]; className: string }) {
  return (
    // Too wide for a phone: the table scrolls, not the page.
    <div className="answer-table-wrap overflow-x-auto">
      <table className={`answer-table ${className}`}>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {inline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, i) => (
                // The name of the column: where the rows stack (an AI answer), it stands before the cell.
                <td key={i} data-label={head[i]?.replace(/\*/g, "")}>
                  {inline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) return <q key={i}>{part.slice(1, -1)}</q>;
    return <Fragment key={i}>{unbroken(part)}</Fragment>;
  });
}

/**
 * "AI-assistent" and "e-mailadres" stay in one piece at the end of a line. With a plain hyphen:
 * the non-breaking one is not in our font and looks different.
 */
export function unbroken(text: string): ReactNode {
  return text.split(/((?:AI|IP|EU-VS|\be)-\p{L}+)/gu).map((piece, j) =>
    j % 2 ? (
      <span key={j} className="whitespace-nowrap">
        {piece}
      </span>
    ) : (
      piece
    ),
  );
}

/** Marks the button that was tapped, on its corner so a narrow button keeps its word on one line. */
export function Picked({ ok }: { ok: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-picked=""
      className={`absolute -top-2.5 right-0 grid h-4 w-4 place-items-center rounded-full border-2 border-current bg-surface text-[10px] leading-none font-extrabold ${ok ? "text-success-ink" : "text-error-ink"}`}
    >
      {ok ? "✓" : "✗"}
    </span>
  );
}

/** Right or wrong for one item: icon and colour, with the same in words for screen readers. */
export function Mark({ ok }: { ok: boolean }) {
  return (
    <span className={`font-extrabold ${ok ? "text-success-ink" : "text-error-ink"}`}>
      <span aria-hidden="true">{ok ? "✓" : "✗"}</span>
      <span className="sr-only">{ok ? "Goed beantwoord: " : "Fout beantwoord: "}</span>
    </span>
  );
}

export function Flame({ className = "", size = 30 }: { className?: string; size?: number }) {
  return (
    <svg className={`flame ${className}`} width={size} height={size * 1.13} viewBox="0 0 30 34" aria-hidden="true">
      <path
        d="M16 1c1 7 12 11 12 20a13 12.5 0 0 1-26 0c0-6 3-9 6-12 0 4 2 5 3 5C10 8 13 4 16 1Z"
        fill="var(--color-flame)"
      />
      <path d="M15 17c1 4 7 6 7 10a7 6 0 0 1-14 0c0-4 5-5 7-10Z" fill="var(--color-flame-core)" />
    </svg>
  );
}

const confettiColors = [
  "var(--color-accent)",
  "var(--color-accent-border)",
  "var(--color-flame)",
  "var(--color-flame-core)",
  "var(--color-success)",
];
const confettiSpots = [
  [8, 9], [18, 4], [29, 12], [40, 3], [58, 5], [70, 11], [82, 4], [91, 10], [6, 24],
  [15, 17], [86, 19], [93, 28], [10, 37], [88, 39], [22, 30], [78, 31], [5, 49], [94, 51],
];

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {confettiSpots.map(([left, top], i) => (
        <i
          key={i}
          style={{
            left: `${left}%`,
            top: `${top}%`,
            transform: `rotate(${((i * 47) % 180) - 90}deg)`,
            background: confettiColors[i % confettiColors.length],
          }}
        />
      ))}
    </div>
  );
}

/** An on/off row: the whole row is the switch. */
export function Toggle({
  label,
  hint,
  on,
  onChange,
}: {
  label: string;
  hint?: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="flex min-h-13 cursor-pointer items-center gap-3 py-1 text-left"
      onClick={() => onChange(!on)}
    >
      <span className="flex-1">
        <span className="block font-extrabold">{label}</span>
        {hint && <span className="block text-sm text-ink-muted">{hint}</span>}
      </span>
      <span className="switch" aria-hidden="true" />
    </button>
  );
}
