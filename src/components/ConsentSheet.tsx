"use client";

import { Modal } from "./Modal";
import { unbroken } from "./ui";

/** Asked once, before the first coach request. */
export function ConsentSheet({ onChoice, onClose }: { onChoice: (yes: boolean) => void; onClose: () => void }) {
  return (
    <Modal title="Feedback van een AI?" onClose={onClose}>
      <p>{unbroken("Je tekst gaat naar een AI-dienst (Cloudflare). We sturen je naam en e-mailadres niet mee.")}</p>
      <p>Typ daarom zelf ook geen namen of andere persoonsgegevens.</p>
      <details className="text-sm">
        <summary className="cursor-pointer py-2 font-extrabold text-accent-ink">Meer weten</summary>
        <p className="quote mt-1">
          We versturen alleen de tekst van je prompt, samen met de opdracht van het level en of je werkt of studeert. Naar Cloudflare Workers AI, met
          het model Gemma van Google. Geen naam, <span className="whitespace-nowrap">e-mailadres</span> of account.
        </p>
      </details>
      <p className="text-sm text-ink-muted">
        Liever niet? Dan kijkt onze eigen server, zonder AI. Je kunt dit altijd wijzigen bij Instellingen.
      </p>
      <button type="button" className="btn" onClick={() => onChoice(true)}>
        Akkoord
      </button>
      <button type="button" className="btn btn-sec" onClick={() => onChoice(false)}>
        Liever niet
      </button>
    </Modal>
  );
}
