"use client";

import { useState } from "react";
import { brand } from "@/config/brand";
import { analyticsReady, chooseStats, statsOn } from "@/lib/analytics";
import { KEEP_DAYS } from "@/lib/analytics/visitor";
import { usePrefs } from "@/lib/prefs";
import { Modal } from "./Modal";
import { unbroken } from "./ui";

export const STATS_SUMMARY =
  "We meten welke levels je doet, wat je goed hebt, wat je kiest en of er iets stukgaat, om de app te verbeteren. Nooit wat je typt, je naam of je e-mailadres.";

/** Asks for the account link in plain words. The details are on /privacy. */
export const LINK_LABEL = `Help ${brand.name} beter maken`;
export const LINK_SUMMARY =
  "Normaal staan onze metingen los van je account. Zet je dit aan, dan koppelen we ze, ook wat je op dit apparaat al deed. Zo zien we beter of mensen terugkomen. Je naam en e-mailadres gaan nooit mee.";

/** In a new tab, so nobody loses what they were filling in. */
export function PrivacyLink() {
  return (
    <a href="/privacy?van=blad" target="_blank" className="self-start py-2 text-sm underline">
      Lees alles over privacy
    </a>
  );
}

/** Tells a new visitor that use is measured, and lets them say no on the spot. Only render in the browser. */
export function StatsNotice() {
  const [open, setOpen] = useState(false);
  const { stats } = usePrefs();
  if (!analyticsReady) return null;
  // Also for a browser that asks not to be followed.
  if (!statsOn(stats))
    return (
      <p className="-mb-3 min-h-12 text-sm text-ink-muted">
        We meten niet hoe jij de app gebruikt. <PrivacyLink />
      </p>
    );
  return (
    <>
      {/* As high as the two lines after "Liever niet", so the screen does not jump. */}
      <p className="-mb-3 min-h-12 text-sm text-ink-muted">
        We meten het gebruik.{" "}
        <button type="button" className="cursor-pointer py-2 underline" onClick={() => setOpen(true)}>
          Wat precies?
        </button>
      </p>
      {open && (
        <div className="text-left">
          <Modal title="Wat we meten" onClose={() => setOpen(false)}>
            <p>{unbroken(STATS_SUMMARY)}</p>
            <p>
              Je apparaat krijgt een willekeurig nummer, zodat we zien of mensen terugkomen. Dat nummer vervalt na{" "}
              {KEEP_DAYS} dagen en hangt niet aan je account, tenzij je daar zelf ja op zegt. De cijfers staan bij PostHog, in de EU.
            </p>
            <p className="text-sm text-ink-muted">
              Je kunt dit altijd wijzigen bij Instellingen. We tellen altijd storingen op onze server en hoe snel en hoe
              vaak AI-feedback lukt, zonder nummer of tekst.
            </p>
            <PrivacyLink />
            {/* Both answers stay in view, also on a low phone; side by side they leave the privacy link free. */}
            {/* On a wide screen as much room under the buttons as beside them (see .stats-dock in globals.css). */}
            <div className="modal-dock stats-dock grid grid-cols-2 gap-3 sm:!pb-5">
              <button type="button" className="btn" onClick={() => setOpen(false)}>
                Prima
              </button>
              <button
                type="button"
                className="btn btn-sec"
                onClick={() => {
                  chooseStats(false);
                  setOpen(false);
                }}
              >
                Liever niet
              </button>
            </div>
          </Modal>
        </div>
      )}
    </>
  );
}
