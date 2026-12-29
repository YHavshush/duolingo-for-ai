"use client";

import { useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { track } from "@/lib/analytics";
import { shareApp, shareLink, type ShareResult } from "@/lib/share";

/** Passes the app on: the share sheet where there is one, a copied link elsewhere. */
export function ShareButton() {
  const [result, setResult] = useState<ShareResult | null>(null);

  // It sits where "Verder" just was, so for a moment it takes no taps: a double tap would open the share sheet.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(timer);
  }, []);
  // One share at a time: a second call while the sheet is open would fail and copy instead.
  const busy = useRef(false);

  async function share() {
    if (busy.current) return;
    busy.current = true;
    const now = await shareApp(window.location.origin);
    busy.current = false;
    setResult(now);
    if (now === "sheet" || now === "copy") track("app_shared", { way: now });
  }

  return (
    <div className="flex w-full flex-col">
      <button type="button" className={`textlink ${ready ? "" : "pointer-events-none"}`} onClick={share}>
        {result === "copy" ? "Gekopieerd. Plak het in een appje of mail." : `Stuur ${brand.name} door`}
      </button>
      {/* After copying the button says it, so this one is only read aloud. */}
      <p role="status" className={result === "copy" ? "sr-only" : "text-center text-base font-bold break-words text-ink-muted empty:hidden"}>
        {result === "copy" && "Link gekopieerd."}
        {result === "failed" && `Kopiëren lukt niet. Dit is de link: ${shareLink(window.location.origin)}`}
      </p>
    </div>
  );
}
