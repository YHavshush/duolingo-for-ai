"use client";

import { useSyncExternalStore } from "react";

/**
 * Sits on top of a sticky bottom bar (the bar is the positioned parent): a fade and a button
 * while there is still something to read underneath it.
 */
export function MoreBelow() {
  const more = useSyncExternalStore(subscribe, hasMore, () => false);
  if (!more) return null;
  return (
    <div className="more-below">
      <button type="button" onClick={() => window.scrollBy({ top: window.innerHeight * 0.45, behavior: "smooth" })}>
        Meer <span aria-hidden="true">↓</span>
      </button>
    </div>
  );
}

/** More than the empty padding at the end of a screen. */
function hasMore() {
  return window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 28;
}

function subscribe(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  window.addEventListener("resize", notify);
  // Content that grows (feedback, a new step) changes the height without a scroll.
  const observer = new ResizeObserver(notify);
  observer.observe(document.body);
  return () => {
    window.removeEventListener("scroll", notify);
    window.removeEventListener("resize", notify);
    observer.disconnect();
  };
}
