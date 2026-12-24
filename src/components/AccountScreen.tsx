"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { PERSONAS } from "@/content/types";
import { analyticsReady, chooseStats, statsOn } from "@/lib/analytics";
import { FOCUS_LEVEL } from "@/lib/focus";
import { localDay } from "@/lib/game";
import { usePrefs, writePrefs, type Theme } from "@/lib/prefs";
import { lastSevenDays, levelStats, visibleStreak } from "@/lib/progress";
import { useDevice, useHydrated } from "@/lib/store";
import { GOALS } from "@/lib/sync";
import { UnsavedError, useAccount } from "./AccountProvider";
import { focusLabels, personaLabels } from "./labels";
import { mascotLines, pickLine } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { Modal } from "./Modal";
import { ReminderSettings, useReminder } from "./Reminder";
import { SkillBars } from "./SkillBars";
import { Toggle } from "./ui";
import { LINK_LABEL, LINK_SUMMARY, PrivacyLink, STATS_SUMMARY } from "./StatsNotice";

const themes: { id: Theme; label: string }[] = [
  { id: "systeem", label: "Systeem" },
  { id: "licht", label: "Licht" },
  { id: "donker", label: "Donker" },
];
const weekdays = ["zo", "ma", "di", "wo", "do", "vr", "za"];

/** While this shows, the button signs out anyway. */
const UNSAVED = "Je laatste voortgang is nog niet opgeslagen. Log je nu toch uit, dan ben je die kwijt.";

export function AccountScreen() {
  const hydrated = useHydrated();
  const account = useAccount();
  const router = useRouter();
  const device = useDevice();
  // Undefined too for a choice from an older version of the start question.
  const goalLevel = device.focus && FOCUS_LEVEL[device.focus];
  const prefs = usePrefs();
  // Loaded with the screen, so the card is there when Instellingen opens.
  const reminder = useReminder(account.status === "user" ? account.email : null);
  const [tab, setTab] = useState<"voortgang" | "instellingen">("voortgang");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const unsaved = error === UNSAVED;

  // Next keeps a left page alive: a dialog or message must not come back with it.
  useLayoutEffect(
    () => () => {
      setConfirming(false);
      setError(null);
      setTab("voortgang");
    },
    [],
  );

  const { progress } = device;
  const today = hydrated ? localDay() : null;
  const stats = levelStats(progress);
  const streak = today ? visibleStreak(progress, today) : 0;

  async function signOut() {
    setBusy(true);
    setError(null);
    try {
      await account.signOut(unsaved);
      router.push("/");
    } catch (e) {
      setError(e instanceof UnsavedError ? UNSAVED : "Uitloggen lukte niet. Probeer het zo nog eens.");
    }
    setBusy(false);
  }

  async function linkStats(on: boolean) {
    setError(null);
    try {
      await account.linkStats(on);
    } catch {
      setError("Dat opslaan lukte niet. Probeer het zo nog eens.");
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await account.deleteAccount();
      setConfirming(false);
      router.push("/");
    } catch {
      setError("Verwijderen lukte niet, je account bestaat nog. Probeer het zo nog eens.");
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-dvh flex-col gap-5 px-5 pt-3 pb-10">
      <header className="flex items-center gap-3">
        <Link href="/" aria-label="Terug naar het pad" className="grid h-12 w-11 place-items-center text-2xl text-ink-muted">
          ←
        </Link>
        <h1 className="text-xl">Account</h1>
      </header>

      {error && !confirming ? (
        <MascotSays pose="oops" line={pickLine(mascotLines.failed, stats.done)} />
      ) : (
        <MascotSays
          pose="idle"
          line={
            tab === "instellingen"
              ? mascotLines.settings
              : // With nothing done yet, the card below already says that progress will come.
                stats.done === 0
                ? mascotLines.account[1]
                : pickLine(mascotLines.account, stats.done)
          }
        />
      )}

      {account.status === "user" && (
        <section className="card">
          {account.name && <p className="text-lg font-extrabold break-words">{account.name}</p>}
          <p className="break-all text-ink-muted">{account.email}</p>
        </section>
      )}
      {account.status === "guest" && (
        <section className="card flex flex-col gap-3">
          <p>Je speelt zonder account. Maak er een om je voortgang te bewaren.</p>
          <Link href="/aanmelden" className="btn">
            Account maken
          </Link>
          <Link href="/inloggen" className="textlink">
            Ik heb al een account
          </Link>
        </section>
      )}
      {account.saveFailed && (
        <p role="alert" className="card text-sm">
          Opslaan in je account lukt nu niet. Je wijzigingen staan wel op dit apparaat.
        </p>
      )}

      <div className="grid grid-cols-2 gap-1 rounded-md bg-surface-2 p-1" role="tablist" aria-label="Account">
        {(["voortgang", "instellingen"] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`min-h-11 cursor-pointer rounded-sm font-extrabold capitalize ${tab === id ? "bg-surface text-accent-ink shadow-md" : "text-ink-muted"}`}
            onClick={() => setTab(id)}
          >
            {id}
          </button>
        ))}
      </div>

      {tab === "voortgang" && stats.done === 0 && (
        <section className="card flex flex-col items-center gap-3 text-center">
          <p className="text-lg font-extrabold">Hier komt jouw voortgang.</p>
          <p>Doe je eerste level (3 minuten).</p>
          <Link href="/les/0.1" className="btn">
            Start level 0.1
          </Link>
        </section>
      )}
      {tab === "voortgang" && stats.done > 0 && (
        <>
      <section aria-label="Statistieken" className="grid grid-cols-2 gap-3">
        <Stat value={String(progress.xp)} label="XP" />
        <Stat value={`${streak} ${streak === 1 ? "dag" : "dagen"}`} label="reeks" />
        <Stat value={String(stats.done)} label="levels klaar" />
        <Stat value={stats.accuracy === null ? "–" : `${stats.accuracy}%`} label="in één keer goed" />
      </section>

      {goalLevel && (
        <section className="card flex flex-col gap-1" aria-labelledby="doel">
          <h2 id="doel" className="text-lg">
            Jouw doel
          </h2>
          <p className="font-extrabold">{focusLabels[device.focus!]}</p>
          <p className="text-sm text-ink-muted">
            {progress.completed[goalLevel] ? `Gelukt in level ${goalLevel} ✓` : `Dat doe je zelf in level ${goalLevel}.`}
          </p>
        </section>
      )}

      <SkillBars progress={progress} />

      {today && (
        <section className="card flex flex-col gap-2" aria-labelledby="week">
          <h2 id="week" className="text-lg">
            Laatste 7 dagen
          </h2>
          <ol className="grid grid-cols-7 gap-1 text-center">
            {lastSevenDays(progress, today).map(({ day, done }) => (
              <li key={day} className="flex flex-col items-center gap-1">
                <span className={`day ${done ? "day-done" : ""}`} aria-hidden="true">
                  {done ? "✓" : ""}
                </span>
                <span className={`text-xs font-bold ${day === today ? "text-accent-ink" : "text-ink-muted"}`}>
                  {weekdays[new Date(`${day}T12:00:00`).getDay()]}
                </span>
                <span className="sr-only">{done ? "geoefend" : "niet geoefend"}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

        </>
      )}

      {tab === "instellingen" && (
        <>
      <Choice
        title="Voorbeelden voor"
        value={device.persona}
        options={PERSONAS.map((id) => ({ id, label: personaLabels[id] }))}
        onChange={(persona) => account.updateSettings({ persona })}
      />
      <Choice
        title="Dagdoel"
        value={device.goal}
        options={GOALS.map((id) => ({ id, label: `${id} min` }))}
        onChange={(goal) => account.updateSettings({ goal })}
      />
      {reminder && <ReminderSettings reminder={reminder} />}
      <Choice title="Thema" value={prefs.theme} options={themes} onChange={(theme) => writePrefs({ theme })} />

      <section className="card flex flex-col gap-1">
        <Toggle label="Geluid en trillen" on={prefs.sound} onChange={(sound) => writePrefs({ sound })} />
        <Toggle
          label="AI-feedback"
          hint="Bij “Jouw beurt” gaat je prompt naar Cloudflare Workers AI (Gemma van Google). Uit: de app kijkt zelf."
          on={device.consent === true}
          onChange={(consent) => account.updateSettings({ consent })}
        />
        {analyticsReady && (
          <Toggle
            label="Gebruik meten"
            hint={STATS_SUMMARY}
            on={hydrated && statsOn(prefs.stats)}
            onChange={(on) => {
              chooseStats(on);
              // No measuring means no link either, also when another device made it and this one does not know yet.
              if (!on && account.status === "user") void linkStats(false);
            }}
          />
        )}
        {analyticsReady && account.status === "user" && (account.statsLink || (hydrated && statsOn(prefs.stats))) && (
          <Toggle label={LINK_LABEL} hint={LINK_SUMMARY} on={account.statsLink !== null} onChange={linkStats} />
        )}
      </section>
      <PrivacyLink />

        </>
      )}

      {error && !confirming && (
        <p role="alert" className="rounded-md bg-error-soft p-3 text-sm font-bold text-error-ink">
          {error}
        </p>
      )}
      {tab === "instellingen" && account.status === "user" && (
        <>
          <button type="button" className="btn btn-sec" disabled={busy} onClick={() => void signOut()}>
            {busy ? "Bezig…" : unsaved ? "Toch uitloggen" : "Uitloggen"}
          </button>
          <button type="button" className="textlink !text-error-ink"
            disabled={busy}
            onClick={() => {
              setError(null);
              setConfirming(true);
            }}
          >
            Account verwijderen
          </button>
        </>
      )}

      {confirming && (
        <Modal title="Account verwijderen?" onClose={() => !busy && setConfirming(false)}>
          <p>
            Je account en alles wat erbij hoort (<span className="whitespace-nowrap">e-mailadres</span>, naam, XP, reeks en voortgang) wordt voorgoed verwijderd. Dit
            kun je niet terugdraaien.
          </p>
          {error && (
            <p role="alert" className="rounded-md bg-error-soft p-3 text-sm font-bold text-error-ink">
              {error}
            </p>
          )}
          <button type="button" className="btn btn-err" disabled={busy} onClick={() => void remove()}>
            {busy ? "Bezig…" : "Ja, verwijder alles"}
          </button>
          <button type="button" className="btn btn-sec" disabled={busy} onClick={() => setConfirming(false)}>
            Annuleren
          </button>
        </Modal>
      )}
    </main>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="card flex flex-col items-center text-center">
      <strong className="font-display text-lg font-semibold">{value}</strong>
      <small className="text-sm font-bold text-ink-muted">{label}</small>
    </div>
  );
}

function Choice<T extends string | number>({
  title,
  value,
  options,
  onChange,
}: {
  title: string;
  value: T | null;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <section className="flex flex-col gap-2" role="group" aria-label={title}>
      <h2 className="text-lg">{title}</h2>
      <div className={`grid gap-3 ${options.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="opt opt-small"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </section>
  );
}
