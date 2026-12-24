"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Original inline drawings for the path: the ribbon and the check chest. */

const ink = "var(--color-accent-strong)";
const gold = "var(--color-flame-core)";
const flame = "var(--color-flame)";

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
export const PATH_GAP = 48;
export const PATH_ROW = 68;
/** The ribbon comes out from under the banner. */
const START = { x: 0.5, y: -48 };

/**
 * The ribbon that curves through all levels of a section, in the accent colour as far as you got.
 * Its parent holds the list of levels; `places` are the node centres as a share of the width.
 */
export function Ribbon({
  places,
  reached,
  current,
}: {
  places: number[];
  /** Index of the last level you can play, -1 for none. */
  reached: number;
  /** The level with the ring around it: the ribbon stops at the ring. */
  current: { index: number; chest: boolean } | null;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ width: number; tops: number[] } | null>(null);

  useLayoutEffect(() => {
    const box = ref.current!.parentElement!;
    const measure = () => {
      // A hidden page measures 0: keep the last size.
      if (!box.offsetWidth) return;
      setSize({ width: box.offsetWidth, tops: [...box.querySelectorAll<HTMLElement>("ol > li")].map((li) => li.offsetTop) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const points = size
    ? [START, ...places.map((x, i) => ({ x, y: (size.tops[i] ?? 0) + PATH_ROW / 2 }))].map(({ x, y }) => ({ x: x * size.width, y }))
    : [];
  const line = (to: number) =>
    points
      .slice(0, to)
      .map(({ x, y }, i) => {
        if (i === 0) return `M${x} ${y}`;
        const middle = (points[i - 1].y + y) / 2;
        return `C${points[i - 1].x} ${middle} ${x} ${middle} ${x} ${y}`;
      })
      .join("");
  const all = line(points.length);
  const done = reached < 0 ? "" : line(reached + 2);
  const ring = current && points[current.index + 1];

  return (
    <svg
      ref={ref}
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      fill="none"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={all} stroke="var(--color-border)" strokeWidth="32" />
      <path d={all} stroke="var(--color-surface-2)" strokeWidth="24" />
      <path d={done} stroke="var(--color-accent-strong)" strokeWidth="32" />
      <path d={done} stroke="var(--color-accent)" strokeWidth="24" />
      <path d={done} stroke="var(--color-on-accent)" strokeOpacity="0.6" strokeWidth="3" strokeDasharray="1 13" />
      {/* The same outline as the ring in globals.css. */}
      {ring && (
        <ellipse cx={ring.x} cy={ring.y + (current.chest ? 1 : 3)} rx="45" ry={current.chest ? 43 : 45} fill="var(--color-bg)" />
      )}
    </svg>
  );
}

/** Marks a level in which you build a prompt yourself. */
export function BuildBadge() {
  return (
    <svg className="absolute -top-2 -right-3 z-10" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
      <circle cx="14" cy="14" r="13" fill={gold} stroke={flame} strokeWidth="2" />
      <path d="M7 14h6v6H7zM15 14h6v6h-6zM11 7h6v6h-6z" fill="#3b2100" />
    </svg>
  );
}
