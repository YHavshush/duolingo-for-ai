"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/** Whether there is still something to read under the bottom of the screen. */
export const useMoreBelow = () => useSyncExternalStore(subscribe, read, () => "fits" as const);

/**
 * Sits on top of a sticky bottom bar: a button while there is still something to read underneath
 * it. It hangs in a strip above the bar, and the bar keeps that much room above itself (see
 * globals.css). At the end the strip turns invisible, so the bar shows no empty top. The room
 * stays as long as the page is too long for the screen: taking it away at the end would make the
 * page jump under a finger.
 */
export function MoreBelow() {
  const state = useMoreBelow();
  if (state === "fits") return null;
  return (
    <div className={`more-below ${state === "end" ? "invisible" : ""}`}>
      <button
        type="button"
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

/** The same button for a sheet that scrolls by itself: put it in the sheet's `.modal-dock`. */
export function MoreInSheet() {
  const anchor = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"fits" | "more" | "end">("fits");
  useEffect(() => {
    const sheet = anchor.current!.closest("dialog")!;
    function read() {
      const strip = sheet.querySelector<HTMLElement>(".more-below")?.offsetHeight ?? 0;
      const height = sheet.scrollHeight - strip;
      // Less than the padding under the button counts as nothing.
      if (height <= sheet.clientHeight + 28) setState("fits");
      else setState(sheet.scrollTop + sheet.clientHeight < sheet.scrollHeight - 28 ? "more" : "end");
    }
    sheet.addEventListener("scroll", read, { passive: true });
    // Also the first measure: the sheet gets its size when it opens.
    const observer = new ResizeObserver(read);
    observer.observe(sheet);
    return () => {
      sheet.removeEventListener("scroll", read);
      observer.disconnect();
    };
  }, []);
  return (
    <>
      <span ref={anchor} hidden />
      {state !== "fits" && (
        <div className={`more-below ${state === "end" ? "invisible" : ""}`}>
          <button
            type="button"
            onClick={() => {
              const sheet = anchor.current!.closest("dialog")!;
              sheet.scrollBy({ top: sheet.clientHeight * 0.45, behavior: "smooth" });
            }}
          >
            Meer <span aria-hidden="true">↓</span>
          </button>
        </div>
      )}
    </>
  );
}
