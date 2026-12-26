"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { countOffer, hourLabel, hourOptions, loadReminder, mayOffer, offerHour, saveReminder, type Reminder } from "@/lib/reminder";
import { createClient } from "@/lib/supabase/client";
import { Modal } from "./Modal";
import { Row } from "./Rows";
import { Toggle } from "./ui";

/**
 * The reminder of the signed-in `owner` (null for a guest). Undefined while loading and when it
 * cannot be read: then nothing about reminders is shown.
 */
export function useReminder(owner: string | null) {
  const [state, setState] = useState<{ owner: string; userId: string; row: Reminder | null }>();

  useEffect(() => {
    const supabase = createClient();
    if (!supabase || !owner) return;
    let current = true;
    async function load() {
      const { data } = await supabase!.auth.getSession();
      const userId = data.session?.user.id;
      if (!userId) return;
      const row = await loadReminder(supabase!, userId);
      if (current) setState({ owner: owner!, userId, row });
    }
    load().catch(() => current && setState(undefined));
    return () => {
      current = false;
    };
  }, [owner]);

  if (!state || state.owner !== owner) return undefined;
  return { ...state, setRow: (row: Reminder | null) => setState({ ...state, row }) };
}

/** The row in the settings, with its choices in a sheet. */
export function ReminderRow({ reminder }: { reminder: NonNullable<ReturnType<typeof useReminder>> }) {
  const { userId, row, setRow } = reminder;
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  // Saves run one after the other; only the newest one may put the old value back.
  const queue = useRef(Promise.resolve());
  const latest = useRef(0);
  const pending = useRef(0);
  const stored = useRef(row);
  const hour = row?.at_hour ?? offerHour(new Date());

  // Next keeps a left page alive: a sheet or message must not come back with it.
  useLayoutEffect(
    () => () => {
      setOpen(false);
      setFailed(false);
    },
    [],
  );

  function change(next: Reminder) {
    const supabase = createClient();
    if (!supabase) return;
    const turn = ++latest.current;
    setFailed(false);
    // With nothing under way, what is on screen is what is stored.
    if (pending.current++ === 0) stored.current = row;
    setRow(next);
    queue.current = queue.current.then(async () => {
      try {
        await saveReminder(supabase, userId, next);
        stored.current = next;
      } catch {
        if (turn !== latest.current) return;
        setRow(stored.current);
        setFailed(true);
      } finally {
        pending.current--;
      }
    });
  }

  const problem = failed && (
    <p role="alert" className="rounded-md bg-error-soft p-3 text-sm font-bold text-error-ink">
      Opslaan lukte niet. Probeer het zo nog eens.
    </p>
  );

  return (
    <>
      <Row
        icon="bell"
        tint="orange"
        label="Herinnering"
        value={row?.enabled ? `Elke dag, ${hourLabel(hour)}` : "Uit"}
        onClick={() => setOpen(true)}
      />
      {!open && problem}
      {open && (
        <Modal title="Herinnering" onClose={() => setOpen(false)}>
          <Toggle
            label="Dagelijkse herinnering"
            hint={`Eén mailtje per dag rond ${hourLabel(hour)}, alleen als je die dag nog niet geoefend hebt.`}
            on={row?.enabled === true}
            onChange={(enabled) => change({ enabled, at_hour: hour })}
          />
          {row?.enabled && (
            <label className="field">
              Hoe laat?
              <select
                className="input"
                value={hour}
                onChange={(event) => change({ enabled: true, at_hour: Number(event.target.value) })}
              >
                {hourOptions(hour).map((h) => (
                  <option key={h} value={h}>
                    {hourLabel(h)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {problem}
          <button type="button" className="btn" onClick={() => setOpen(false)}>
            Klaar
          </button>
        </Modal>
      )}
    </>
  );
}

/** Asked after a level, at most three times: only for an account that never answered. */
export function ReminderOffer({ owner }: { owner: string | null }) {
  const reminder = useReminder(owner);
  const [hour] = useState(() => offerHour(new Date()));
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const [allowed] = useState(mayOffer);
  const offered = allowed && reminder?.row === null;
  useEffect(() => {
    if (offered) countOffer();
  }, [offered]);

  if (!reminder || !offered || answer === "no") return null;

  async function reply(enabled: boolean) {
    const supabase = createClient();
    if (!supabase || !reminder) return;
    const saving = saveReminder(supabase, reminder.userId, { enabled, at_hour: hour });
    if (!enabled) {
      setAnswer("no");
      // Not saved means asked again next time, which is fine.
      saving.catch(() => {});
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      await saving;
      setAnswer("yes");
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  if (answer === "yes") {
    return (
      <p role="status" className="card w-full font-extrabold">
        Doe ik! Aanpassen kan bij Instellingen.
      </p>
    );
  }
  return (
    <section className="card rise flex w-full flex-col gap-2 short:!py-3" aria-label="Dagelijkse herinnering">
      <p className="font-extrabold text-balance">Zal ik je elke dag rond {hourLabel(hour)} mailen als je nog niet geoefend hebt?</p>
      <div className="grid grid-cols-2 items-center gap-3">
        <button type="button" className="btn btn-sec" disabled={busy} onClick={() => void reply(true)}>
          Ja, graag
        </button>
        <button type="button" className="textlink" disabled={busy} onClick={() => void reply(false)}>
          Nee, dank je
        </button>
      </div>
      {failed && (
        <p role="alert" className="text-sm font-bold text-balance text-error-ink">
          Opslaan lukte niet. Probeer het zo nog eens.
        </p>
      )}
    </section>
  );
}
