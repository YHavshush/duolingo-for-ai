"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const never = () => () => {};

/** The arrow on /privacy: back to the settings when that is where the reader came from. */
export function BackLink() {
  const settings = useSyncExternalStore(never, () => window.location.search === "?van=instellingen", () => false);
  return (
    <Link
      href={settings ? "/instellingen" : "/"}
      aria-label={settings ? "Terug naar instellingen" : "Naar het pad"}
      className="grid h-12 w-11 place-items-center text-2xl text-ink-muted"
    >
      ←
    </Link>
  );
}
