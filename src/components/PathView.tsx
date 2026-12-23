"use client";

import Link from "next/link";
import { levels } from "@/content/legacy";
import { brand } from "@/config/brand";
import { useProgress } from "@/lib/use-progress";
import { isUnlocked, visibleStreak } from "@/lib/progress";
import { localDay } from "@/lib/game";

// Zigzag offsets for the Duolingo-style path.
const offsets = [0, 48, 72, 48, 0, -48, -72, -48, 0, 48];

export function PathView() {
  const { progress } = useProgress();
  const streak = visibleStreak(progress, localDay());
  const current = levels.find((l) => progress.completed[l.id] === undefined)?.id ?? null;
  const doneToday = progress.lastDay === localDay();

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-bg/90 px-5 py-4 backdrop-blur">
        <span className="font-display text-2xl font-black text-accent">{brand.name}</span>
        <div className="flex items-center gap-4 font-display text-lg font-extrabold">
          <span className={streak > 0 ? "text-flame" : "text-ink-2"} title="Dagen op rij">
            🔥 {streak}
          </span>
          <span className="text-accent" title="XP">
            ⚡ {progress.xp}
          </span>
        </div>
      </header>

      <section className="mx-5 mt-2 rounded-3xl bg-accent p-5 text-accent-ink">
        <p className="text-sm font-bold uppercase tracking-wider opacity-80">AI voor op kantoor</p>
        <p className="mt-1 font-display text-xl font-extrabold">
          {doneToday ? "Je reeks is veilig voor vandaag. Lekker bezig!" : "Eén les per dag houdt je reeks in leven."}
        </p>
      </section>

      <ol className="flex flex-col items-center gap-6 py-10">
        {levels.map((level, i) => {
          const done = progress.completed[level.id] !== undefined;
          const open = isUnlocked(progress, level.id) && level.steps.length > 0;
          const isCurrent = level.id === current && open;
          const soon = level.steps.length === 0;
          const node = (
            <span
              className={`flex h-20 w-20 items-center justify-center rounded-full font-display text-2xl font-black shadow-[0_6px_0_0_rgba(0,0,0,0.15)] transition ${
                done ? "bg-good text-white" : open ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink-2 shadow-none"
              } ${isCurrent ? "ring-8 ring-accent-soft" : ""}`}
            >
              {done ? "✓" : open ? level.id : "🔒"}
            </span>
          );
          return (
            <li key={level.id} className="flex flex-col items-center" style={{ transform: `translateX(${offsets[i % offsets.length]}px)` }}>
              {isCurrent && (
                <span className="mb-2 rounded-xl bg-surface px-3 py-1 text-sm font-bold text-accent shadow-sm">Start</span>
              )}
              {open ? (
                <Link href={`/les/${level.id}`} aria-label={`Level ${level.id}: ${level.title}`}>
                  {node}
                </Link>
              ) : (
                <span aria-label={`Level ${level.id}: ${level.title} (${soon ? "binnenkort" : "op slot"})`}>{node}</span>
              )}
              <span className={`mt-2 max-w-40 text-center text-sm font-semibold ${open || done ? "text-ink" : "text-ink-2"}`}>
                {level.title}
              </span>
              {soon && <span className="text-xs text-ink-2">binnenkort</span>}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
