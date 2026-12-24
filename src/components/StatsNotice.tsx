"use client";

import { useState } from "react";
import { analyticsReady } from "@/lib/analytics";
import { KEEP_DAYS } from "@/lib/analytics/visitor";
import { Modal } from "./Modal";

export const STATS_SUMMARY =
  "We meten welke schermen en levels je doet, om de app te verbeteren. Nooit wat je typt, je naam of je e-mailadres.";

/** Tells a new visitor, before anything else, that use is measured and how to stop it. */
export function StatsNotice() {
  const [open, setOpen] = useState(false);
  if (!analyticsReady) return null;
  return (
    <>
      <p className="text-sm text-ink-muted">
        We meten hoe de app gebruikt wordt.{" "}
        <button type="button" className="cursor-pointer py-2 underline" onClick={() => setOpen(true)}>
          Wat precies?
        </button>
      </p>
      {open && (
        <div className="text-left">
          <Modal title="Wat we meten" onClose={() => setOpen(false)}>
            <p>{STATS_SUMMARY}</p>
            <p>
              Je apparaat krijgt een willekeurig nummer, zodat we zien of mensen terugkomen. Dat nummer hangt niet aan je
              account en vervalt na {KEEP_DAYS} dagen.
            </p>
            <p>Van de AI-feedback meten we hoe snel en hoe vaak die lukt, zonder dat nummer.</p>
            <p>De cijfers staan bij PostHog, in de EU. We gebruiken ze niet voor reclame en verkopen ze niet.</p>
            <p>Liever niet? Zet “Gebruik meten” uit onder Account, bij Instellingen.</p>
            <button type="button" className="btn" onClick={() => setOpen(false)}>
              Sluiten
            </button>
          </Modal>
        </div>
      )}
    </>
  );
}
