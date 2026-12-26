"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * The arrow on /privacy: back to the settings when that is where the reader came from. From a
 * form or the start questions the page is in a new tab: then it closes, and they are still there.
 */
export function BackLink() {
  const from = useSyncExternalStore(never, () => window.location.search, () => "");
  const settings = from === "?van=instellingen";
  const [stuck, setStuck] = useState(false);
  if (from === "?van=blad") {
    return (
      <>
        <button
          type="button"
          className="textlink order-last ml-auto"
          onClick={() => {
            window.close();
            // Still here: this browser does not let the page close its own tab.
            setStuck(true);
          }}
        >
          Sluiten
        </button>
        {stuck && (
          <>
            <p role="status" className="order-last text-sm">
              Sluit dit tabblad om verder te gaan.
            </p>
            <Link href="/" className="textlink order-last">
              Naar de app
            </Link>
          </>
        )}
      </>
    );
  }
  return (
    <Link
      href={settings ? "/instellingen" : "/"}
      aria-label={settings ? "Terug naar instellingen" : "Naar het pad"}
      className="-ml-[3px] grid h-12 w-11 items-center justify-items-start text-2xl text-ink-muted"
    >
      ←
    </Link>
  );
}
