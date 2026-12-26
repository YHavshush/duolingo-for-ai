"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { UnsavedError, useAccount } from "./AccountProvider";
import { explain, PasswordField, shortPassword } from "./AuthForm";
import { Mascot, type Pose } from "./Mascot";

/** A mailed link that was used or has expired. */
const DEAD_LINK = ["otp_expired", "otp_disabled", "user_not_found", "user_banned"];

/** Only here: another person is signed in on this device, so the warning is about their progress. */
const OTHER_UNSAVED =
  "Op dit apparaat is nog iemand anders ingelogd. De laatste voortgang van dat account is niet opgeslagen en gaat verloren als je doorgaat.";

/**
 * Both halves of "Wachtwoord vergeten?": asking for the mail, and (arriving from its link)
 * choosing a new password. A `token_hash` link works in any browser: one button checks it and
 * signs in, so an expired link is told before anything is typed. An older `code` link has signed
 * the visitor in already.
 */
export function PasswordScreen() {
  const account = useAccount();
  const params = useSearchParams();
  const tokenHash = params.get("token_hash");
  // Kept from the first render: the address is cleaned once the link has been used.
  const [fromLink] = useState(() => {
    if (params.has("error") || params.has("error_code")) return "error";
    return params.has("code") ? "code" : null;
  });
  const [deadToken, setDeadToken] = useState<string | null>(null);
  const dead = tokenHash !== null && tokenHash === deadToken;
  const choosing = !tokenHash && account.status === "user";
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
      const code = (e as { code?: string }).code;
      if (tokenHash && code && DEAD_LINK.includes(code)) setDeadToken(tokenHash);
      else setError(e instanceof UnsavedError ? OTHER_UNSAVED : explain(e));
    }
    setBusy(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (choosing) {
      const short = shortPassword(String(form.get("password")));
      if (short) return setError(short);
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
      <Message pose="cheer" title="Je wachtwoord is aangepast" text={account.email ? `Je bent ingelogd als ${account.email}.` : "Je bent al ingelogd."}>
        <Link href="/" className="btn">
          Naar het pad
        </Link>
      </Message>
    );
  }
  // Not checked on opening: that would let a mail scanner use the link up.
  if (tokenHash && !dead) {
    return (
      <Message
        pose="carry"
        title="Nieuw wachtwoord"
        // Whose link it is shows only after the check, and it may not be who is signed in here.
        text={account.status === "user"
            ? `Je bent nu ingelogd als ${account.email}. Is deze link voor een ander account, dan ga je daarmee verder en log je hier uit.`
            : "Tik op de knop om verder te gaan."}
      >
        {error && (
          <p role="alert" className="rounded-md bg-error-soft p-3 text-sm font-bold text-error-ink">
            {error}
          </p>
        )}
        <button
          type="button"
          className="btn"
          disabled={busy}
          // After the warning, a second tap switches all the same.
          onClick={() => void run(() => account.openResetLink(tokenHash, error === OTHER_UNSAVED), () => {})}
        >
          {busy ? "Bezig…" : error === OTHER_UNSAVED ? "Ga toch door" : "Kies een nieuw wachtwoord"}
        </button>
        {/* Back to the app: the link stays unused. */}
        {account.status === "user" && error !== OTHER_UNSAVED && (
          <Link href="/" className="textlink">
            Terug
          </Link>
        )}
      </Message>
    );
  }
  if (sent) {
    return (
      <Message
        pose="carry"
        title="Check je mail"
        text={`Is er een account met ${sent}, dan staat er een link in je mail. Niets gezien? Kijk bij de ongewenste mail.`}
      >
        <Link href="/inloggen" className="btn">
          Terug naar inloggen
        </Link>
      </Message>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col px-5 pt-3 pb-6">
      <Link href="/inloggen" aria-label="Terug" className="-ml-[3px] grid h-12 w-11 items-center justify-items-start text-2xl text-ink-muted">
        ←
      </Link>
      <form className="flex flex-1 flex-col gap-4" onSubmit={submit}>
        <Mascot pose={error ? "oops" : "idle"} className="mx-auto h-40 w-40 short:h-32 short:w-32" decorative />
        <h1 className="text-center text-xl">{choosing ? "Kies een nieuw wachtwoord" : "Wachtwoord vergeten?"}</h1>
        {choosing && account.email && <p className="text-center break-words">Voor {account.email}</p>}
        {!choosing && (dead || fromLink) && (
          <p role="alert" className="card text-sm">
            {/* Only an older `code` link depends on the browser that asked for it. */}
            Deze link werkt niet meer{!dead && fromLink === "code" && ", of je opende hem in een andere browser"}. Vraag
            hieronder een nieuwe aan.
          </p>
        )}
        {choosing ? (
          <PasswordField label="Nieuw wachtwoord" autoComplete="new-password" hint="Minstens 8 tekens." />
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
        <div className="flex-1 lg:hidden" />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Bezig…" : choosing ? "Bewaar wachtwoord" : "Stuur mij een link"}
        </button>
      </form>
    </main>
  );
}

/** The robot, a title and what to do next, centred. */
export function Message({ pose, title, text, children }: { pose: Pose; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
      <Mascot pose={pose} className="mx-auto h-44 w-44 short:h-32 short:w-32" decorative />
      <h1 className="text-xl">{title}</h1>
      {text && <p className="break-words">{text}</p>}
      {children}
    </main>
  );
}
