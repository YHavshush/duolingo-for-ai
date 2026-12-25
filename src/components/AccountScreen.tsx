"use client";

import Link from "next/link";
import { levels } from "@/content/levels";
import { FOCUS_LEVEL } from "@/lib/focus";
import { localDay } from "@/lib/game";
import { canPlay, lastSevenDays, levelStats, visibleStreak, type Progress } from "@/lib/progress";
import { useDevice, useHydrated } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { Icon } from "./icons";
import { focusLabels } from "./labels";
import { Mascot } from "./Mascot";
import { Row, Rows } from "./Rows";
import { SkillCards } from "./SkillCards";
import { Flame } from "./ui";

const allCards = levels.filter((l) => l.remember);
const weekdays = ["zo", "ma", "di", "wo", "do", "vr", "za"];

export function AccountScreen() {
  const hydrated = useHydrated();
  const account = useAccount();
  const device = useDevice();
  const { progress } = device;
  const guest = account.status === "guest";
  const today = hydrated ? localDay() : null;
  const stats = levelStats(progress);
  const started = stats.done > 0;
  const cards = allCards.filter((l) => progress.completed[l.id]).length;
  // Undefined too for a choice from an older version of the start question.
  const goalLevel = device.focus && FOCUS_LEVEL[device.focus];

  return (
    <main className="flex min-h-dvh flex-col gap-5 pb-10">
      <div className={`hero ${started ? "pb-18" : "pb-6"}`}>
        <header className="flex items-center gap-1 px-4 pt-3">
          <Link href="/" aria-label="Terug naar het pad" className="-ml-2.5 grid h-11 w-11 place-items-center">
            <Icon name="back" size={24} />
          </Link>
          <h1 className="mr-auto text-xl">Account</h1>
          <Link href="/instellingen" aria-label="Instellingen" className="hero-button">
            <Icon name="gear" size={24} />
          </Link>
        </header>
        <div className="flex items-center gap-4 px-5 pt-2">
          <span className="grid h-21 w-21 flex-none place-items-center rounded-full bg-accent-soft">
            <Mascot pose={started ? "proud" : "wave"} className="h-17 w-16" decorative />
          </span>
          <div className="min-w-0">
            <p className="font-display text-xl leading-tight font-semibold break-words">
              {account.status === "user" ? account.name || "Jouw account" : guest ? "Zonder account" : ""}
            </p>
            {/* As a heading the address broke in the middle of a word. Here a long one breaks before the @ first. */}
            {account.status === "user" && (
              <p className="text-sm wrap-anywhere">
                {account.email?.split("@")[0]}
                <wbr />@{account.email?.split("@")[1]}
              </p>
            )}
            <p className="text-sm">
              {progress.xp} XP · {stats.done} van {levels.length} levels
            </p>
            {stats.accuracy !== null && <p className="text-sm">{stats.accuracy}% in één keer goed</p>}
          </div>
        </div>
      </div>

      {started && today && <StreakBlock progress={progress} today={today} />}

      <div className="flex flex-col gap-5 px-4">
        {guest && (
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
        {started ? (
          <SkillCards progress={progress} />
        ) : (
          <section className="card flex flex-col items-center gap-3 text-center">
            <p className="text-lg font-extrabold">Hier komt jouw voortgang.</p>
            <p>Doe je eerste level (3 minuten).</p>
            <Link href="/les/0.1" className="btn">
              Start level 0.1
            </Link>
          </section>
        )}
        <Rows>
          <Row icon="cards" label="Mijn kaarten" hint={`${cards} van ${allCards.length} verzameld`} href="/kaarten" />
          {goalLevel && (
            <Row
              icon="target"
              label={focusLabels[device.focus!]}
              hint={progress.completed[goalLevel] ? `Je doel, gelukt in level ${goalLevel} ✓` : `Jouw doel, in level ${goalLevel}`}
              href={canPlay(progress, goalLevel, guest) ? `/les/${goalLevel}` : undefined}
            />
          )}
        </Rows>
      </div>
    </main>
  );
}

/** The streak and the last seven days, over the edge of the header. */
function StreakBlock({ progress, today }: { progress: Progress; today: string }) {
  const streak = visibleStreak(progress, today);
  return (
    <section className="streak" aria-label="Je reeks">
      <div className="flex items-center gap-3">
        <Flame size={46} />
        <div>
          <p className="font-display text-3xl leading-none font-bold">
            {streak === 0 ? "Nieuwe reeks" : `${streak} ${streak === 1 ? "dag" : "dagen"}`}
          </p>
          <p className="mt-1 font-extrabold">{streak === 0 ? "Hij start met je volgende level." : streak === 1 ? "geoefend" : "op rij geoefend"}</p>
        </div>
      </div>
      <ol className="mt-3 flex justify-between px-1 text-center">
        {lastSevenDays(progress, today).map(({ day, done }) => (
          <li key={day} className="flex flex-col items-center gap-1">
            <span className={`day ${done ? "day-done" : ""} ${day === today ? "day-today" : ""}`} aria-hidden="true">
              {done ? "✓" : ""}
            </span>
            <span className="text-xs font-extrabold">{weekdays[new Date(`${day}T12:00:00`).getDay()]}</span>
            <span className="sr-only">{done ? "geoefend" : "niet geoefend"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
