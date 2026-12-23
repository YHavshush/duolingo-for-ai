"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { brand } from "@/config/brand";
import { PERSONAS, type Persona } from "@/content/types";
import { afterAuth } from "@/lib/account";
import { useDevice } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { Mascot } from "./Mascot";
import { MascotSays } from "./MascotSays";
import { personaLabels } from "./labels";

/** Dutch messages for the errors people actually run into. */
function explain(error: unknown): string {
  const code = (error as { code?: string })?.code;
  switch (code) {
    case "invalid_credentials":
      return "E-mailadres of wachtwoord klopt niet.";
    case "user_already_exists":
      return "Er is al een account met dit e-mailadres. Log in.";
    case "email_not_confirmed":
      return "Bevestig eerst je e-mailadres via de mail die we stuurden.";
    case "weak_password":
      return "Kies een sterker wachtwoord (minstens 8 tekens).";
    case "email_address_invalid":
    case "email_address_not_authorized":
      return "Naar dit e-mailadres kunnen we nu geen mail sturen. Probeer een ander adres.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Te veel pogingen. Wacht even en probeer het dan opnieuw.";
    default:
      return "Dat lukte niet. Probeer het zo nog eens.";
  }
}

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const signup = mode === "signup";
  const account = useAccount();
  const router = useRouter();
  const next = afterAuth(useSearchParams().get("next"));
  const device = useDevice();
  const [picked, setPersona] = useState<Persona | null>(null);
  const persona = picked ?? device.persona;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  // Switching between signing up and logging in keeps the lesson to continue with.
  const withNext = (path: string) => (next === "/" ? path : `${path}?next=${next}`);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setBusy(true);
    setError(null);
    try {
      if (signup) {
        const outcome = await account.signUp(email, password, persona, String(form.get("name") ?? "").trim());
        if (outcome === "confirm-email") {
          setConfirm(email);
          setBusy(false);
          return;
        }
      } else {
        await account.signIn(email, password);
      }
      // The page stays alive after leaving it, so leave the button usable.
      setBusy(false);
      router.push(next);
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  }

  if (confirm) {
    return (
      <main className="flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
        <Mascot pose="carry" className="mx-auto h-32 w-32" decorative />
        <h1 className="text-xl">Check je mail</h1>
        <p className="break-words">
          We stuurden een link naar {confirm}. Bevestig je adres en log daarna in. Wat je al speelde, blijft op dit
          apparaat staan.
        </p>
        <Link href={withNext("/inloggen")} className="btn">
          Inloggen
        </Link>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col px-5 pt-3 pb-6">
      <Link href="/" aria-label="Sluiten" className="grid h-12 w-12 place-items-center text-2xl text-ink-muted">
        ×
      </Link>
      <form className="flex flex-1 flex-col gap-4" onSubmit={submit}>
        <div>
          <p className="eyebrow">{brand.name}</p>
          <h1 className="text-xl">{signup ? "Maak je account" : "Inloggen"}</h1>
        </div>
        <MascotSays
          pose={error ? "oops" : signup ? "wave" : "idle"}
          line={error ? "Oeps, kijk even hieronder." : signup ? "Leuk dat je blijft!" : "Welkom terug!"}
          size="h-16 w-16"
        />
        {signup && (
          <label className="field">
            Voornaam (mag leeg)
            <input className="input" type="text" name="name" autoComplete="given-name" maxLength={40} />
          </label>
        )}
        <label className="field">
          E-mailadres
          <input className="input" type="email" name="email" autoComplete="email" placeholder="naam@voorbeeld.nl" required />
        </label>
        <label className="field">
          Wachtwoord
          <input
            className="input"
            type="password"
            name="password"
            autoComplete={signup ? "new-password" : "current-password"}
            minLength={signup ? 8 : undefined}
            placeholder={signup ? "Minstens 8 tekens" : ""}
            required
          />
        </label>
        {signup && !device.onboarded && (
          <fieldset>
            <legend className="mb-1 text-sm font-extrabold">Wat past bij jou?</legend>
            <div className="grid grid-cols-2 gap-3">
              {PERSONAS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="opt opt-small flex-col"
                  aria-pressed={persona === id}
                  onClick={() => setPersona(id)}
                >
                  {personaLabels[id]}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        {error && (
          <p role="alert" className="rounded-md bg-error-soft p-3 text-sm font-bold text-error-ink">
            {error}
          </p>
        )}
        <div className="flex-1" />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Bezig…" : signup ? "Account maken" : "Inloggen"}
        </button>
        <Link href={withNext(signup ? "/inloggen" : "/aanmelden")} className="textlink">
          {signup ? "Ik heb al een account" : "Nog geen account? Maak er een"}
        </Link>
      </form>
    </main>
  );
}
