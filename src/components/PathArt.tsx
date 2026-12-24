/** Original inline drawings for the path: section scenes, the trail and the check chest. */

const ink = "var(--color-accent-strong)";
const paper = "var(--color-surface)";
const gold = "var(--color-flame-core)";
const flame = "var(--color-flame)";

/** Section 0: a desk with a laptop. Section 1 and later: a speech bubble and a notebook. */
export function SectionScene({ section }: { section: number }) {
  return (
    <svg viewBox="0 0 96 72" width="96" height="72" aria-hidden="true" className="flex-none">
      <circle cx="50" cy="36" r="34" fill={paper} opacity=".16" />
      {section === 0 ? (
        <>
          <rect x="6" y="54" width="84" height="7" rx="3.5" fill={gold} />
          <path d="M16 61v9M80 61v9" stroke={flame} strokeWidth="5" strokeLinecap="round" />
          <rect x="28" y="22" width="40" height="28" rx="4" fill={paper} />
          <rect x="33" y="27" width="30" height="18" rx="2" fill={ink} />
          <path d="M38 33h14M38 39h20" stroke={paper} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M22 50h52l-3 4H25Z" fill={paper} />
          <rect x="74" y="42" width="11" height="12" rx="3" fill={flame} />
          <path d="M85 45q6 2 0 6" fill="none" stroke={flame} strokeWidth="2.5" />
          <path d="M77 37q3-3 0-6" fill="none" stroke={paper} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <g transform="rotate(8 62 46)">
            <rect x="46" y="24" width="34" height="42" rx="5" fill={gold} />
            <path d="M54 36h18M54 45h18M54 54h11" stroke={ink} strokeWidth="3" strokeLinecap="round" />
            <path d="M46 32h-4M46 44h-4M46 56h-4" stroke={paper} strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M14 8h34q8 0 8 8v14q0 8-8 8H30L18 47l2-9h-6q-8 0-8-8V16q0-8 8-8Z" fill={paper} />
          <circle cx="20" cy="23" r="3.5" fill={ink} />
          <circle cx="31" cy="23" r="3.5" fill={ink} />
          <circle cx="42" cy="23" r="3.5" fill={ink} />
        </>
      )}
    </svg>
  );
}

/** The reward at each section check: closed until the check is done. */
export function Chest({ state }: { state: "locked" | "open" | "done" }) {
  const locked = state === "locked";
  // Locked still looks like a prize: a clear outline and gold bands, only the lock is closed.
  const body = locked ? "var(--color-accent-soft)" : "var(--color-accent)";
  const edge = ink;
  const band = gold;
  return (
    <svg viewBox="0 0 80 72" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="40" cy="67" rx="34" ry="5" fill="rgb(11 20 64 / 0.16)" />
      {state === "done" ? (
        <>
          <path d="M12 26 8 10q32-12 64 0l-4 16Z" fill={edge} />
          <circle cx="28" cy="31" r="8" fill={gold} stroke={flame} strokeWidth="2" />
          <circle cx="50" cy="29" r="9" fill={gold} stroke={flame} strokeWidth="2" />
          <path d="M40 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={gold} stroke={flame} strokeWidth="1.5" />
        </>
      ) : (
        <>
          <path d="M10 34v-8q0-16 16-16h28q16 0 16 16v8Z" fill={body} stroke={edge} strokeWidth="3" />
          <path d="M22 11v23M58 11v23" stroke={band} strokeWidth="6" />
        </>
      )}
      <rect x="10" y="33" width="60" height="31" rx="6" fill={body} stroke={edge} strokeWidth="3" />
      <path d="M22 34v29M58 34v29" stroke={band} strokeWidth="6" />
      <rect x="32" y="29" width="16" height="18" rx="5" fill={locked ? "var(--color-ink-muted)" : gold} />
      <circle cx="40" cy="36" r="3" fill={locked ? "var(--color-surface)" : ink} />
      <path d="M40 37v5" stroke={locked ? "var(--color-surface)" : ink} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Height of the gap between two rows of the path, and of a row, in px. */
export const PATH_GAP = 60;
export const PATH_ROW = 68;
/** Evenly spaced, and clear of both nodes (also of the ring around the current one). */
const dots = [14, 25, 36, 47];

/**
 * Dots on the straight line from one node to the next, in the gap under a row.
 * `from` and `to` are node centres as a share of the width. `rise` is how far above
 * the gap the line starts: half a row when the node sits right on top of it.
 */
export function Trail({ from, to, walked, rise }: { from: number; to: number; walked: boolean; rise: number }) {
  return (
    <span className="pointer-events-none absolute inset-x-0 top-full" style={{ height: PATH_GAP }} aria-hidden="true">
      {dots.map((y) => {
        const t = (rise + y) / (rise + PATH_GAP + PATH_ROW / 2);
        return (
          <i
            key={y}
            className={`trail-dot ${walked ? "trail-dot-walked" : ""}`}
            style={{ left: `${(from + (to - from) * t) * 100}%`, top: y }}
          />
        );
      })}
    </span>
  );
}
