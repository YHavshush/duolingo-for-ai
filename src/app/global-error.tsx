"use client";

import posthog from "posthog-js";
import { useEffect } from "react";
import "./globals.css";

// Replaces the root layout when a render error reaches the top, so it brings its own html and body.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    <html lang="nl" data-accent="blauw" className="h-full">
      <body className="flex min-h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <title>Er ging iets mis</title>
        <h1 className="text-2xl font-bold">Er ging iets mis</h1>
        <button type="button" className="cursor-pointer font-bold underline" onClick={reset}>
          Probeer opnieuw
        </button>
      </body>
    </html>
  );
}
