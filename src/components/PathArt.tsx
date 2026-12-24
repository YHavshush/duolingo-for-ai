"use client";

import { useLayoutEffect, useRef, useState } from "react";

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
/** Clear space between a node's drawn edge and the first or last dot. */
const CLEAR = 12;
/** Roughly the distance between two dot centres. */
const STEP = 12;

/**
 * The drawn outline of a node around its centre, in px: an ellipse (nodes, and the ring around
 * the current one) or a box (the chest drawing). The hard lip under a node is part of it.
 */
export type NodeShape = { rx: number; ry: number; cy: number; box?: boolean };

export const SHAPES = {
  node: { rx: 31, ry: 31, cy: 3 },
  current: { rx: 45, ry: 42, cy: 0 },
  /** The account step has a border, so its ring sits 4px closer. */
  account: { rx: 41, ry: 39, cy: 1 },
  /** The 80x72 drawing scaled to 62px wide: top at the lid, bottom at its ground shadow. */
  chest: { rx: 26, ry: 24.6, cy: 3.3, box: true },
  chestDone: { rx: 26, ry: 26.4, cy: 1.6, box: true },
} satisfies Record<string, NodeShape>;

/** How far the outline reaches from the node's centre in the direction (ux, uy). */
function reach({ rx, ry, cy, box }: NodeShape, ux: number, uy: number): number {
  if (box) {
    const edge = uy > 0 ? cy + ry : ry - cy;
    return Math.min(rx / Math.abs(ux), edge / Math.abs(uy));
  }
  const a = (ux / rx) ** 2 + (uy / ry) ** 2;
  const b = (-2 * uy * cy) / ry ** 2;
  const c = (cy / ry) ** 2 - 1;
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}

/**
 * Dots on the straight line from one node to the next, with the same clear space at both ends.
 * `from` and `to` are node centres as a share of the width. A node with a bubble under it
 * (`fromShape` null) starts the dots under its row.
 */
export function Trail({
  from,
  to,
  fromShape,
  toShape,
  walked,
}: {
  from: number;
  to: number;
  fromShape: NodeShape | null;
  toShape: NodeShape;
  walked: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [row, setRow] = useState<{ width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const li = ref.current!.parentElement!;
    const measure = () => {
      // A hidden page measures 0: keep the last size.
      if (li.offsetWidth) setRow({ width: li.offsetWidth, height: li.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(li);
    return () => observer.disconnect();
  }, []);

  const dots: { x: number; y: number }[] = [];
  if (row) {
    const centre = PATH_ROW / 2;
    const dx = (to - from) * row.width;
    const dy = row.height - centre + PATH_GAP + centre;
    const length = Math.hypot(dx, dy);
    const ux = dx / length;
    const uy = dy / length;
    // Half of the 9x7 dot, measured along the line.
    const dot = 1 / Math.hypot(ux / 4.5, uy / 3.5);
    const start = fromShape ? reach(fromShape, ux, uy) + CLEAR + dot : (row.height - centre + CLEAR + dot) / uy;
    const end = length - reach(toShape, -ux, -uy) - CLEAR - dot;
    const count = Math.max(2, Math.round((end - start) / STEP) + 1);
    for (let i = 0; i < count; i++) {
      const at = start + ((end - start) * i) / (count - 1);
      dots.push({ x: from * row.width + ux * at, y: centre + uy * at - row.height });
    }
  }

  return (
    <span ref={ref} className="pointer-events-none absolute inset-x-0 top-full" style={{ height: PATH_GAP }} aria-hidden="true">
      {dots.map((d, i) => (
        <i key={i} className={`trail-dot ${walked ? "trail-dot-walked" : ""}`} style={{ left: d.x, top: d.y }} />
      ))}
    </span>
  );
}

/** Small drawings in the empty side of the path, so it is not one long row of circles. */
export function Milestone({ kind }: { kind: number }) {
  return (
    <svg viewBox="0 0 64 64" width="60" height="60" aria-hidden="true">
      <ellipse cx="32" cy="57" rx="24" ry="5" fill="var(--color-surface-2)" />
      {kind % 3 === 0 ? (
        <>
          <path d="M22 56V10" stroke={ink} strokeWidth="4" strokeLinecap="round" />
          <path d="M24 12h26l-8 9 8 9H24Z" fill={flame} />
        </>
      ) : kind % 3 === 1 ? (
        <>
          <path d="M32 40C18 38 14 26 16 18c12 0 18 8 16 22Zm0-4c0-14 6-22 18-22 1 12-6 22-18 22Z" fill="var(--color-success)" />
          <path d="M20 40h24l-3 16H23Z" fill={gold} />
          <rect x="17" y="37" width="30" height="7" rx="3" fill={flame} />
        </>
      ) : (
        <>
          <path d="M32 8a17 17 0 0 1 9 31v7H23v-7a17 17 0 0 1 9-31Z" fill={gold} stroke={flame} strokeWidth="3" />
          <path d="M24 51h16M27 56h10" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M26 26l6 6 6-6M32 32v10" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        </>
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
