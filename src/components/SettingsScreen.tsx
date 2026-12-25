"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { PERSONAS } from "@/content/types";
import { analyticsReady, chooseStats, statsOn } from "@/lib/analytics";
import { usePrefs, writePrefs, type Theme } from "@/lib/prefs";
import { useDevice, useHydrated } from "@/lib/store";
import { GOALS } from "@/lib/sync";
import { UnsavedError, useAccount } from "./AccountProvider";
import { Icon } from "./icons";
import { personaLabels, personaShort } from "./labels";
import { Modal } from "./Modal";
import { ReminderRow, useReminder } from "./Reminder";
import { Row, Rows } from "./Rows";
import { LINK_LABEL, LINK_SUMMARY } from "./StatsNotice";
import { Toggle } from "./ui";

const themes: Record<Theme, string> = { systeem: "Zoals je apparaat", licht: "Licht", donker: "Donker" };

/** While this shows, the button signs out anyway. */
const UNSAVED = "Je laatste voortgang is nog niet opgeslagen. Log je nu toch uit, dan ben je die kwijt.";

type Sheet = "persona" | "goal" | "theme" | "link" | "delete";

export function SettingsScreen() {
  const hydrated = useHydrated();
  const account = useAccount();
  const router = useRouter();
  const device = useDevice();
  const prefs = usePrefs();
  const user = account.status === "user";
  const reminder = useReminder(user ? account.email : null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const unsaved = error === UNSAVED;
  const measuring = hydrated && statsOn(prefs.stats);

  // Next keeps a left page alive: a dialog or message must not come back with it.
  useLayoutEffect(
    () => () => {
      setSheet(null);
      setError(null);
    },
    [],
  );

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
      // Without measuring it cannot go back on: the row is gone too.
      if (!on && !measuring) setSheet(null);
    } catch {
      setError("Dat opslaan lukte niet. Probeer het zo nog eens.");
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await account.deleteAccount();
      setSheet(null);
      router.push("/");
    } catch {
      setError("Verwijderen lukte niet, je account bestaat nog. Probeer het zo nog eens.");
    }
    setBusy(false);
  }

  const close = () => setSheet(null);
  const alert = error && (
    <p role="alert" className="rounded-md bg-error-soft p-3 text-sm font-bold text-error-ink">
      {error}
    </p>
  );

  return (
    <main className="flex min-h-dvh flex-col gap-5 px-4 pt-3 pb-10">
      <header className="flex items-center gap-1">
        <Link href="/account" aria-label="Terug naar je account" className="-ml-2.5 grid h-11 w-11 place-items-center">
          <Icon name="back" size={24} />
        </Link>
        <h1 className="text-xl">Instellingen</h1>
      </header>

      {account.saveFailed && (
        <p role="alert" className="card text-sm">
          Opslaan in je account lukt nu niet. Je wijzigingen staan wel op dit apparaat.
        </p>
      )}

      <Rows title="Leren">
        <Row
          icon={device.persona === "student" ? "cap" : "bag"}
          label="Voorbeelden"
          value={device.persona ? personaShort[device.persona] : "Kies"}
          onClick={() => setSheet("persona")}
        />
        <Row icon="target" label="Dagdoel" value={device.goal ? `${device.goal} minuten` : "Kies"} onClick={() => setSheet("goal")} />
        {reminder && <ReminderRow reminder={reminder} />}
      </Rows>

      <Rows title="App">
        <Row icon="moon" label="Thema" value={themes[prefs.theme]} onClick={() => setSheet("theme")} />
        <Row
          icon="sound"
          tint="orange"
          label="Geluid en trillen"
          on={prefs.sound}
          onClick={() => writePrefs({ sound: !prefs.sound })}
        />
      </Rows>

      <Rows title="Privacy en gegevens">
        <Row
          icon="spark"
          label="AI-feedback"
          hint="Bij “Jouw beurt”. Aan: je tekst gaat naar een AI-dienst (Cloudflare). Uit: simpele tips van de app."
          on={device.consent === true}
          onClick={() => account.updateSettings({ consent: device.consent !== true })}
        />
        {analyticsReady && (
          <Row
            icon="chart"
            tint="green"
            label="Gebruik meten"
            hint="Wat je in de app doet, om hem beter te maken. Nooit wat je typt, je naam of je e‑mailadres."
            on={measuring}
            onClick={() => {
              chooseStats(!measuring);
              // No measuring means no link either, also when another device made it and this one does not know yet.
              if (measuring && user) void linkStats(false);
            }}
          />
        )}
        {analyticsReady && user && (account.statsLink || measuring) && (
          <Row
            icon="heart"
            tint="orange"
            label={LINK_LABEL}
            value={account.statsLink ? "Aan" : "Uit"}
            onClick={() => {
              setError(null);
              setSheet("link");
            }}
          />
        )}
        <Row icon="shield" tint="green" label="Lees alles over privacy" href="/privacy?van=instellingen" />
      </Rows>

      {sheet === null && alert}
      {user && (
        <div className="flex flex-col gap-1">
          <button type="button" className="btn btn-sec" disabled={busy} onClick={() => void signOut()}>
            {busy ? "Bezig…" : unsaved ? "Toch uitloggen" : "Uitloggen"}
          </button>
          <button
            type="button"
            className="textlink !text-error-ink"
            disabled={busy}
            onClick={() => {
              setError(null);
              setSheet("delete");
            }}
          >
            Account verwijderen
          </button>
          <p className="text-center text-sm text-balance wrap-anywhere text-ink-muted">Ingelogd als {account.email}</p>
        </div>
      )}

      {sheet === "persona" && (
        <Choice
          title="Welke voorbeelden passen bij jou?"
          value={device.persona}
          options={PERSONAS.map((id) => ({ id, label: personaLabels[id] }))}
          onPick={(persona) => account.updateSettings({ persona })}
          onClose={close}
        />
      )}
      {sheet === "goal" && (
        <Choice
          title="Hoelang oefen je per dag?"
          value={device.goal}
          options={GOALS.map((id) => ({ id, label: `${id} minuten` }))}
          onPick={(goal) => account.updateSettings({ goal })}
          onClose={close}
        />
      )}
      {sheet === "theme" && (
        <Choice
          title="Thema"
          value={prefs.theme}
          options={(Object.keys(themes) as Theme[]).map((id) => ({ id, label: themes[id] }))}
          onPick={(theme) => writePrefs({ theme })}
          onClose={close}
        />
      )}
      {sheet === "link" && (
        <Modal title={LINK_LABEL} onClose={close}>
          <p>{LINK_SUMMARY}</p>
          <Toggle label="Metingen koppelen aan mijn account" on={account.statsLink !== null} onChange={(on) => void linkStats(on)} />
          {alert}
          <button type="button" className="btn" onClick={close}>
            Klaar
          </button>
        </Modal>
      )}
      {sheet === "delete" && (
        <Modal title="Account verwijderen?" onClose={() => !busy && close()}>
          <p>
            Je account en alles wat erbij hoort (<span className="whitespace-nowrap">e-mailadres</span>, naam, XP, reeks en voortgang) wordt voorgoed verwijderd. Dit
            kun je niet terugdraaien.
          </p>
          {alert}
          <button type="button" className="btn btn-err" disabled={busy} onClick={() => void remove()}>
            {busy ? "Bezig…" : "Ja, verwijder alles"}
          </button>
          <button type="button" className="btn btn-sec" disabled={busy} onClick={close} data-first>
            Annuleren
          </button>
        </Modal>
      )}
    </main>
  );
}

/** One question in a sheet. Picking an answer saves it and closes the sheet. */
function Choice<T extends string | number>({
  title,
  value,
  options,
  onPick,
  onClose,
}: {
  title: string;
  value: T | null;
  options: { id: T; label: string }[];
  onPick: (id: T) => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className="opt opt-small"
          aria-pressed={value === o.id}
          onClick={() => {
            onPick(o.id);
            onClose();
          }}
        >
          {o.label}
        </button>
      ))}
      <button type="button" className="textlink" onClick={onClose}>
        Annuleren
      </button>
    </Modal>
  );
}
