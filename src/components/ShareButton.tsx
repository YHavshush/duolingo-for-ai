"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { shareApp, shareLink, type ShareResult } from "@/lib/share";

/** Passes the app on: the share sheet where there is one, a copied link elsewhere. */
export function ShareButton() {
  const [result, setResult] = useState<ShareResult | null>(null);

  async function share() {
    const now = await shareApp(window.location.origin);
    setResult(now);
    if (now === "sheet" || now === "copy") track("app_shared", { way: now });
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <button type="button" className="btn btn-sec" onClick={share}>
        Stuur naar een collega
      </button>
      <p role="status" className="text-center text-sm font-bold break-words text-ink-muted empty:hidden">
        {result === "copy" && "Link gekopieerd. Plak hem in je bericht."}
        {result === "failed" && `Kopiëren lukt niet. Dit is de link: ${shareLink(window.location.origin)}`}
      </p>
    </div>
  );
}
