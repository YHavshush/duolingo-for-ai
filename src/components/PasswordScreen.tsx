"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAccount } from "./AccountProvider";
import { explain, PasswordField } from "./AuthForm";
import { Mascot, type Pose } from "./Mascot";

/**
 * Both halves of "Wachtwoord vergeten?": asking for the mail, and (arriving from its link,
 * which signs the visitor in) choosing a new password.
 */
export function PasswordScreen() {
  const account = useAccount();
  const params = useSearchParams();
  // Kept from the first render: the address is cleaned once the link has been used.
  const [fromLink] = useState(() => params.has("code") || params.has("error") || params.has("error_code"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function run(action: () => Promise<void>, then: () => void) {
    setBusy(true);
    setError(null);
    try {
      await action();
      then();
    } catch (e) {
      setError(explain(e));
    }
    setBusy(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (account.status === "user") {
      void run(
        () => account.updatePassword(String(form.get("password"))),
        () => setSaved(true),
      );
    } else {
      const email = String(form.get("email"));
      void run(
        () => account.requestPasswordReset(email),
        () => setSent(email),
      );
    }
  }

  if (account.status === "loading") return <Message pose="idle" title="Even laden…" />;
  if (saved) {
    return (
      <Message pose="cheer" title="Je wachtwoord is aangepast" text="Je bent al ingelogd.">
        <Link href="/" className="btn">
          Naar het pad
        </Link>
      </Message>
    );
  }
  if (sent) {
    return (
      <Message
        pose="carry"
        title="Check je mail"
        text={`Is er een account met ${sent}, dan staat er een link in je mail. Open die op dit apparaat, in dezelfde browser. Niets gezien? Kijk bij de ongewenste mail.`}
      >
        <Link href="/inloggen" className="btn">
          Terug naar inloggen
        </Link>
      </Message>
    );
  }

  const choosing = account.status === "user";
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-3 pb-6">
      <Link href="/inloggen" aria-label="Terug" className="grid h-12 w-12 place-items-center text-2xl text-ink-muted">
        ←
      </Link>
      <form className="flex flex-1 flex-col gap-4" onSubmit={submit}>
        <Mascot pose={error ? "oops" : "think"} className="mx-auto h-40 w-40 short:h-32 short:w-32" decorative />
        <h1 className="text-center text-xl">{choosing ? "Kies een nieuw wachtwoord" : "Wachtwoord vergeten?"}</h1>
        {!choosing && fromLink && (
          <p role="alert" className="card text-sm">
            Deze link werkt niet meer, of je opende hem in een andere browser. Vraag hieronder een nieuwe aan.
          </p>
        )}
        {choosing ? (
          <PasswordField label="Nieuw wachtwoord" autoComplete="new-password" minLength={8} placeholder="Minstens 8 tekens" />
        ) : (
          <>
            <p className="text-center">Vul je e-mailadres in. We sturen je een link om een nieuw wachtwoord te kiezen.</p>
            <label className="field">
              E-mailadres
              <input className="input" type="email" name="email" autoComplete="email" placeholder="naam@voorbeeld.nl" required />
            </label>
          </>
        )}
        {error && (
          <p role="alert" className="rounded-md bg-error-soft p-3 text-sm font-bold text-error-ink">
            {error}
          </p>
        )}
        <div className="flex-1" />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Bezig…" : choosing ? "Bewaar wachtwoord" : "Stuur mij een link"}
        </button>
      </form>
    </main>
  );
}

function Message({ pose, title, text, children }: { pose: Pose; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
      <Mascot pose={pose} className="mx-auto h-44 w-44 short:h-32 short:w-32" decorative />
      <h1 className="text-xl">{title}</h1>
      {text && <p className="break-words">{text}</p>}
      {children}
    </main>
  );
}
