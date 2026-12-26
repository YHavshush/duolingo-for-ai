"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { levels } from "@/content/levels";
import type { Level } from "@/content/types";
import { keepColour } from "@/lib/keep";
import { useDevice, useHydrated } from "@/lib/store";
import { Icon } from "./icons";
import { KeepCard } from "./KeepCard";
import { KeepIcon } from "./KeepIcon";
import { MascotSays } from "./MascotSays";
import { Modal } from "./Modal";
import { curlyLevel } from "@/lib/text";

/** All cards of the finished levels, to read again. */
export function KeepCardsScreen() {
  const hydrated = useHydrated();
  const { progress } = useDevice();
  const [open, setOpen] = useState<Level | null>(null);
  // Next keeps a left page alive: an open card must not come back with it.
  useLayoutEffect(() => () => setOpen(null), []);
  // An open card is a step in the history, so the browser's back button closes it.
  const closing = useRef(false);
  useEffect(() => {
    const back = () => {
      closing.current = false;
      setOpen(null);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  function show(level: Level) {
    window.history.pushState({ card: level.id }, "");
    setOpen(level);
  }
  function close() {
    // A double tap must not go back twice.
    if (closing.current) return;
    closing.current = true;
    window.history.back();
  }

  const all = levels.filter((l) => l.remember).map(curlyLevel);
  const has = (l: Level) => progress.completed[l.id] !== undefined;
  const count = all.filter(has).length;

  return (
    <main className="flex min-h-dvh flex-col gap-4 px-5 pt-4 pb-8">
      <Link href="/account" aria-label="Terug naar je account" className="-ml-4 grid h-11 w-11 place-items-center">
        <Icon name="back" size={24} />
      </Link>
      <div>
        <h1 className="text-2xl">Mijn kaarten</h1>
        {hydrated && (
          <p className="font-bold text-ink-muted">
            {count} van {all.length} verzameld
          </p>
        )}
      </div>
      {hydrated && count === 0 && (
        <MascotSays layout="column" pose="wave" line="Na elk level krijg je een kaart." size="h-36 w-36" />
      )}
      <ul className="grid grid-cols-2 gap-3">
        {hydrated && all.map((level) => (
          <li key={level.id}>
            {!has(level) ? (
              <p className="flex h-full min-h-32 flex-col justify-end rounded-[28px] border-2 border-dashed border-border p-4 text-ink-muted">
                <span className="text-sm font-bold">Level {level.id}</span>
                <span className="font-display text-lg leading-tight font-semibold">Nog te halen</span>
              </p>
            ) : (
              <button
                type="button"
                className={`light-island keep-card part-${keepColour(level)} flex h-full min-h-32 w-full cursor-pointer flex-col items-start justify-between gap-3 p-4 text-left`}
                onClick={() => show(level)}
              >
                <KeepIcon name={level.remember!.points[0].icon} className="-ml-1 h-9 w-9 text-white" />
                <span className="text-white">
                  <span className="block text-sm font-bold">Level {level.id}</span>
                  <span className="block font-display text-lg leading-tight font-semibold">{level.remember!.title}</span>
                </span>
              </button>
            )}
          </li>
        ))}
      </ul>
      {open?.remember && (
        <Modal title={`Level ${open.id}`} onClose={close}>
          <KeepCard level={open} card={open.remember} />
          <div className="modal-dock">
            <button type="button" className="btn" onClick={close}>
              Sluiten
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
