"use client";

import { CrashScreen } from "@/components/CrashScreen";
import { EnsureTheme } from "@/components/EnsureTheme";
import "./globals.css";

/** Replaces the root layout when that breaks, so it brings its own html, styles and theme. */
export default function GlobalError({ error }: { error: unknown }) {
  return (
    <html lang="nl" data-accent="blauw" className="h-full" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <title>Er ging iets mis</title>
        <EnsureTheme />
        <CrashScreen error={error} where="app" />
      </body>
    </html>
  );
}
