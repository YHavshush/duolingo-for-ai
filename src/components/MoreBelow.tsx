"use client";

import { useSyncExternalStore } from "react";

/**
 * Sits on top of a sticky bottom bar: a button while there is still something to read underneath
 * it. It has a strip of its own, so it covers nothing. The strip stays as long as the page is
 * too long for the screen: taking it away at the end would make the page jump under a finger.
 */
export function MoreBelow() {
  const state = useSyncExternalStore(subscribe, read, () => "fits" as const);
  if (state === "fits") return null;
  return (
    <div className="more-below">
      <button
        type="button"
        className={state === "end" ? "invisible" : ""}
        onClick={() => window.scrollBy({ top: window.innerHeight * 0.45, behavior: "smooth" })}
      >
        Meer <span aria-hidden="true">↓</span>
      </button>
    </div>
  );
}

/** More than the empty padding at the end of a screen counts; the strip itself does not. */
function read(): "fits" | "more" | "end" {
  const height = document.documentElement.scrollHeight;
  const strip = document.querySelector<HTMLElement>(".more-below")?.offsetHeight ?? 0;
  if (height - strip <= window.innerHeight + 28) return "fits";
  return window.scrollY + window.innerHeight < height - strip - 28 ? "more" : "end";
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
