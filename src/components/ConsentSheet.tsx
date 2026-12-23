"use client";

import { Modal } from "./Modal";

/** Asked once, before the first coach request. */
export function ConsentSheet({ onChoice, onClose }: { onChoice: (yes: boolean) => void; onClose: () => void }) {
  return (
    <Modal title="Feedback van een AI?" onClose={onClose}>
      <p>
        <strong>Wat we versturen:</strong> alleen de tekst van je prompt, samen met de opdracht van het level. Geen naam,
        e-mailadres of account.
      </p>
      <p>
        <strong>Naar wie:</strong> Cloudflare Workers AI, met het model Gemma van Google.
      </p>
      <p>Typ daarom zelf geen namen of andere persoonsgegevens in je prompt.</p>
      <p className="text-sm text-ink-muted">
        Liever niet? Dan kijkt de app zelf, op een simpelere manier. Je kunt dit altijd wijzigen bij je account.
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
