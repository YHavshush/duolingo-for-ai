"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Original inline drawings for the path: the landscape, the ribbon and the check chest. */

/**
 * The hills behind a section, as wide as the window. The colours come from the section's `light`
 * class in globals.css; from the second section on, its sky lies over the last hill of the one before.
 */
export function Hills({ first }: { first: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2" aria-hidden="true">
      {[first ? null : 0, 17, 38, 59, 80].map(
        (top, i) =>
          top !== null && (
            <div key={i} className="absolute inset-x-0 bottom-0" style={{ top: `${top}%`, color: i ? `var(--hill-${i})` : "var(--sky)" }}>
              <svg viewBox="0 0 390 36" preserveAspectRatio="none" className="absolute inset-x-0 -top-9 h-9 w-full" fill="currentColor">
                <path d={i % 2 ? "M0 18Q98 -18 195 18T390 18V37H0Z" : "M0 18Q98 54 195 18T390 18V37H0Z"} />
              </svg>
              <div className="h-full bg-current" />
            </div>
          ),
      )}
    </div>
  );
}

/** One small drawing per section. A new section only needs a new one here. */
const views = [
  <g key="trees" transform="translate(-12 0)">
    <Tree />
    <g transform="translate(30 12) scale(.7)">
      <Tree />
    </g>
  </g>,
  <g key="boat">
    <path d="M-34 22q9-7 17 0t17 0 17 0 17 0" fill="none" stroke="#7fbcd6" strokeWidth="4" strokeLinecap="round" />
    <path d="M-26 0h52q-5 17-16 17h-20Q-21 17-26 0Z" fill="#f5820a" />
    <path d="M0-4v-36l22 36Z" fill="#fff" />
    <path d="M-5-4v-26l-14 26Z" fill="#ffd23f" />
  </g>,
];

function Tree() {
  return (
    <>
      <rect x="-4" width="8" height="20" rx="3" fill="#a87b4f" />
      <circle cy="-10" r="19" fill="#69b98a" />
      <circle cx="-6" cy="-15" r="7" fill="#8fd0a8" />
    </>
  );
}

export function View({ section, side }: { section: number; side: "left" | "right" }) {
  return (
    <svg
      viewBox="-38 -44 76 72"
      className={`pointer-events-none absolute top-1/2 h-14 w-15 -translate-y-1/2 ${side === "left" ? "left-1" : "right-1"}`}
      aria-hidden="true"
    >
      {views[section]}
    </svg>
  );
}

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
          <path d="M12 34 8 10q32-12 64 0l-4 24Z" fill={edge} />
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
      <path d={all} stroke="var(--edge)" strokeWidth="32" />
      <path d={all} stroke="var(--color-surface)" strokeWidth="24" />
      <path d={done} stroke="var(--color-accent-strong)" strokeWidth="32" />
      <path d={done} stroke="var(--color-accent)" strokeWidth="24" />
      <path d={done} stroke="var(--color-on-accent)" strokeOpacity="0.6" strokeWidth="3" strokeDasharray="1 13" />
      {/* The same outline as the ring in globals.css. */}
      {ring && (
        <circle cx={ring.x} cy={ring.y + (current.chest ? 1 : 3)} r="45" fill="var(--color-surface)" />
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
