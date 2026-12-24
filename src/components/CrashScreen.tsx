"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { reportCrash } from "@/lib/analytics/report";
import { Mascot } from "./Mascot";

/** What people see when a screen breaks (`error.tsx`) or the whole app does (`global-error.tsx`). */
export function CrashScreen({ error, where }: { error: unknown; where: "screen" | "app" }) {
  // Next only leaves this screen when the address changes, so on the path itself the link would do nothing.
  const onPath = usePathname() === "/";
  useEffect(() => reportCrash(error, where), [error, where]);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-5 text-center">
      <Mascot pose="oops" className="mx-auto h-40 w-40" decorative />
      <h1 className="text-2xl">Oeps, er ging iets mis</h1>
      <p>Dat ligt aan ons, niet aan jou. De levels die je af hebt, ben je niet kwijt.</p>
      {/* A full reload instead of Next's retry(): it also helps when a new version went live meanwhile. */}
      <button type="button" className="btn" onClick={() => window.location.reload()}>
        Probeer opnieuw
      </button>
      {!onPath && (
        <Link href="/" className="textlink">
          Naar het pad
        </Link>
      )}
    </main>
  );
}
