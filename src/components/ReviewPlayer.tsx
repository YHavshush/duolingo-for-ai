"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import type { Level, Persona } from "@/content/types";
import { localDay } from "@/lib/game";
import { curlyLevel } from "@/lib/text";
import { dayAfter, reviewLevel, reviewSlots } from "@/lib/review";
import { useDevice, useHydrated } from "@/lib/store";
import { Gate, Run } from "./LessonPlayer";
import { MascotSays } from "./MascotSays";

/** The questions missed on an earlier day, played like a level. */
export function ReviewPlayer() {
  const hydrated = useHydrated();
  const device = useDevice();
  // Fixed once started: finishing changes what is due.
  const [started, setStarted] = useState<{ level: Level; persona: Persona; owner: string | null } | null>(null);

  // Next keeps a left page alive (hidden). A finished review must not come back on the next visit.
  const finished = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!finished.current) return;
      finished.current = false;
      setStarted(null);
    },
    [],
  );

  // Somebody who signs out halfway leaves nothing for the next person on this device.
  const mine = started && (started.owner === null || started.owner === device.owner);
  if (mine) return <Run level={started.level} persona={started.persona} review onFinished={() => (finished.current = true)} />;
  if (!hydrated) return <Gate title="Even laden…" />;

  const slots = reviewSlots(device.review, localDay());
  if (slots.length === 0) {
    const later = reviewSlots(device.review, dayAfter(localDay())).length > 0;
    return (
      <Gate
        pose="proud"
        title="Vandaag niets te herhalen"
        text={
          later
            ? "Morgen staat hier een korte herhaling voor je klaar."
            : "Heb je een vraag fout, dan komt die een dag later hier terug."
        }
      >
        <Link href="/" className="btn">
          Naar het pad
        </Link>
      </Gate>
    );
  }
  const minutes = Math.ceil(slots.length / 2);
  return (
    <main className="flex min-h-dvh flex-col px-5 pt-4 pb-6">
      <Link href="/" aria-label="Sluiten" className="-ml-0.5 grid h-12 w-11 items-center justify-items-start text-2xl text-ink-muted">
        ×
      </Link>
      <div className="flex flex-1 flex-col justify-center gap-5 pb-5">
        <MascotSays pose="wave" line="Weet je het nog?" size="h-40 w-40 short:h-28 short:w-28" layout="column" />
        <div className="card flex flex-col gap-2">
          <p className="eyebrow">Herhaling</p>
          <h1 className="text-2xl">Even opfrissen</h1>
          <p className="text-lg">Vragen uit eerdere levels, vooral die je fout had. Zo blijft het hangen.</p>
          <p className="text-sm font-bold text-ink-muted">
            {slots.length} {slots.length === 1 ? "vraag" : "vragen"}, ongeveer {minutes} {minutes === 1 ? "minuut" : "minuten"}
          </p>
        </div>
      </div>
      <button type="button" className="btn" onClick={() => setStarted({ level: curlyLevel(reviewLevel(slots)), persona: device.persona, owner: device.owner })}>
        Start
      </button>
    </main>
  );
}
