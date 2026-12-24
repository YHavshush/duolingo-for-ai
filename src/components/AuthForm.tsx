"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { brand } from "@/config/brand";
import { PERSONAS, type Persona } from "@/content/types";
import { afterAuth } from "@/lib/account";
import { analyticsReady, statsOn, track } from "@/lib/analytics";
import { AUTH_ERRORS, type AuthError } from "@/lib/analytics/errors";
import { usePrefs } from "@/lib/prefs";
import { useDevice, useHydrated } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { Mascot } from "./Mascot";
import { MascotSays } from "./MascotSays";
import { personaLabels } from "./labels";
import { LINK_LABEL, LINK_SUMMARY, PrivacyLink, STATS_SUMMARY } from "./StatsNotice";

const EXISTS = "Dit e-mailadres heeft al een account.";

/** Dutch messages for the errors people actually run into. */
export function explain(error: unknown): string {
  const code = (error as { code?: string })?.code;
  switch (code) {
    case "invalid_credentials":
      return "E-mailadres of wachtwoord klopt niet.";
    case "user_already_exists":
      return EXISTS;
    case "email_not_confirmed":
      return "Bevestig eerst je e-mailadres via de mail die we stuurden.";
    case "weak_password":
      return "Kies een sterker wachtwoord (minstens 8 tekens).";
    case "same_password":
      return "Dit is je oude wachtwoord. Kies een nieuw.";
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

/** Only a known error code is measured, never the message: that could hold the address. */
function reasonOf(error: unknown): AuthError {
  const code = (error as { code?: string })?.code;
  return AUTH_ERRORS.find((known) => known === code) ?? "other";
}

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const signup = mode === "signup";
  const account = useAccount();
  const router = useRouter();
  const next = afterAuth(useSearchParams().get("next"));
  const device = useDevice();
  const { stats } = usePrefs();
  const measuring = useHydrated() && analyticsReady && statsOn(stats);
  const [picked, setPersona] = useState<Persona | null>(null);
  const persona = picked ?? device.persona;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (signup) track("signup_viewed", {});
  }, [signup]);

  // Switching between signing up and logging in keeps the lesson to continue with.
  const withNext = (path: string) => (next === "/" ? path : `${path}?next=${next}`);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setBusy(true);
    setError(null);
    try {
      if (signup) {
        const outcome = await account.signUp(email, password, persona, String(form.get("name") ?? "").trim(), form.has("link"));
        track("signup_done", { confirm_email: outcome === "confirm-email" });
        if (outcome === "confirm-email") {
          setConfirm(email);
          setBusy(false);
          return;
        }
      } else {
        await account.signIn(email, password);
        track("login_done", {});
      }
      // The page stays alive after leaving it, so leave nothing filled in and the button usable.
      element.reset();
      setBusy(false);
      router.push(next);
    } catch (e) {
      setError(explain(e));
      track(signup ? "signup_failed" : "login_failed", { reason: reasonOf(e) });
      setBusy(false);
    }
  }

  if (confirm) {
    return (
      <main className="flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
        <Mascot pose="carry" className="mx-auto h-44 w-44 short:h-32 short:w-32" decorative />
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
        <PasswordField
          label="Wachtwoord"
          autoComplete={signup ? "new-password" : "current-password"}
          minLength={signup ? 8 : undefined}
          placeholder={signup ? "Minstens 8 tekens" : ""}
        />
        {!signup && (
          <Link href="/wachtwoord" className="textlink -mt-2 self-start">
            Wachtwoord vergeten?
          </Link>
        )}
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
            {error === EXISTS && (
              <>
                {" "}
                <Link href={withNext("/inloggen")} className="underline">
                  Inloggen
                </Link>
              </>
            )}
          </p>
        )}
        {signup && measuring && (
          <label className="flex cursor-pointer items-start gap-3 py-1">
            <input type="checkbox" name="link" className="mt-1 h-6 w-6 shrink-0 accent-accent-strong" />
            <span>
              <span className="block font-extrabold">{LINK_LABEL}</span>
              <span className="block text-sm text-ink-muted">Mag, hoeft niet. {LINK_SUMMARY} Uitzetten kan onder Account.</span>
            </span>
          </label>
        )}
        {signup && <WhatWeKeep />}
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

/** A password input with a button that shows what was typed. */
export function PasswordField({ label, ...input }: { label: string } & React.ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  return (
    <label className="field">
      {label}
      <span className="relative block">
        <input {...input} className="input pr-24" type={shown ? "text" : "password"} name="password" required />
        <button
          type="button"
          className="absolute inset-y-0 right-0 cursor-pointer px-4 text-sm font-extrabold text-accent-ink"
          aria-label={shown ? "Verberg wachtwoord" : "Toon wachtwoord"}
          onClick={() => setShown(!shown)}
        >
          {shown ? "Verberg" : "Toon"}
        </button>
      </span>
    </label>
  );
}

/** Plain facts about the data, next to where it is asked for. */
function WhatWeKeep() {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer py-2 font-extrabold text-accent-ink">Wat we bewaren</summary>
      <div className="quote flex flex-col gap-2">
        <p>
          Je e-mailadres, je voornaam als je die invult, je keuzes (werk of studie, dagdoel, AI-feedback), je XP, reeks en
          afgeronde levels. Koppel je je gebruik aan je account, dan ook het nummer en de dag waarop je ja zei. Dat staat bij Supabase, in de EU.
        </p>
        <p>
          Mail, zoals voor een nieuw wachtwoord of je dagelijkse herinnering als je die aanzet, versturen we via Resend.
          Dat krijgt daarvoor je e-mailadres en voornaam.
        </p>
        <p>Een prompt gaat alleen naar een AI-dienst (Cloudflare) als jij daar ja op zegt.</p>
        {analyticsReady && <p>{STATS_SUMMARY}</p>}
        <p>Onder Account kun je je account en alles wat erbij hoort verwijderen.</p>
        <PrivacyLink />
      </div>
    </details>
  );
}
