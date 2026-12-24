"use client";

import Link from "next/link";
import posthog from "posthog-js";
import { levels } from "@/content/levels";
import { brand } from "@/config/brand";
import { currentLevelId, GUEST_LEVEL_ID, isUnlocked, visibleStreak } from "@/lib/progress";
import { localDay } from "@/lib/game";
import { useDevice, useHydrated } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { Mascot } from "./Mascot";
import { Flame } from "./ui";

/** Section titles from the curriculum. */
const sections = ["Kennismaken met AI", "Goed vragen"];

const offsets = [8, 48, 82, 40, 74, 22];

export function PathView() {
  const hydrated = useHydrated();
  const { progress } = useDevice();
  const account = useAccount();

  // "Today" and saved progress only exist in the browser.
  const today = hydrated ? localDay() : null;
  const streak = today ? visibleStreak(progress, today) : 0;
  const current = currentLevelId(progress);
  const guest = account.status === "guest";

  return (
    <main className="flex min-h-dvh flex-col pb-10">
      <header className="sticky top-0 z-10 flex items-center gap-2 bg-bg px-4 py-3">
        <h1 className="mr-auto text-lg">{brand.name}</h1>
        <span className="pill" aria-label={`Reeks: ${streak} ${streak === 1 ? "dag" : "dagen"}`}>
          <Flame size={16} />
          {streak}
        </span>
        <span className="pill">{progress.xp} XP</span>
      </header>

      <div className="px-4">
        {guest && (
          <div className="card mb-4">
            <p className="font-extrabold">Probeer level 0.1 zonder account.</p>
            <p className="text-sm text-ink-muted">Met een account bewaar je je voortgang en speel je verder.</p>
            <div className="mt-1 flex justify-center gap-6">
              <Link href="/aanmelden" className="textlink">
                Account maken
              </Link>
              <Link href="/inloggen" className="textlink">
                Inloggen
              </Link>
            </div>
          </div>
        )}
        {account.saveFailed && (
          <p role="alert" className="card mb-4 text-sm">
            Opslaan in je account lukt nu niet. Je voortgang staat wel op dit apparaat.
          </p>
        )}
        {streak > 0 && (
          <div className="card mb-4 flex items-center gap-3">
            <Mascot pose="neutral" className="h-16 w-16 flex-none" />
            <p className="font-extrabold">
              {progress.lastDay === today
                ? "Je reeks is veilig voor vandaag."
                : "Doe vandaag één level, dan loopt je reeks door."}
            </p>
          </div>
        )}
      </div>

      {sections.map((title, section) => {
        const inSection = levels.filter((l) => l.section === section);
        return (
          <section key={title} className="px-4" aria-labelledby={`sectie-${section}`}>
            <div className="mt-2 rounded-md bg-accent px-4 py-3 text-on-accent shadow-[0_var(--lip)_0_var(--color-accent-strong)]">
              <p className="text-xs font-extrabold">Sectie {section}</p>
              <h2 id={`sectie-${section}`} className="text-lg">
                {title}
              </h2>
            </div>
            <ol className="my-7 flex flex-col gap-6">
              {inSection.map((level, i) => {
                const done = progress.completed[level.id] !== undefined;
                const needsAccount = guest && level.id !== GUEST_LEVEL_ID;
                const open = !needsAccount && isUnlocked(progress, level.id);
                const isCurrent = open && level.id === current;
                const flip = Math.floor(i / 3) % 2 === 1;
                const offset = offsets[i % offsets.length];
                const state = done && !needsAccount ? "klaar" : isCurrent ? "nu aan de beurt" : open ? "open" : "op slot";
                const name = level.kind === "check" ? "Sectie-check" : `Level ${level.id}`;
                const node = (
                  <span className={`node ${open ? "" : "node-locked"} ${isCurrent ? "node-current" : ""}`}>
                    {done && !needsAccount ? <CheckIcon /> : !open ? <LockIcon /> : level.kind === "check" ? <StarIcon /> : "▶"}
                  </span>
                );
                const label = (
                  <span className={`max-w-40 text-sm font-bold leading-tight ${flip ? "text-right" : ""}`}>
                    <small className={`block text-xs ${isCurrent ? "text-accent-ink" : "text-ink-muted"}`}>
                      {isCurrent ? `Start · ${name}` : name}
                    </small>
                    {level.title}
                  </span>
                );
                const row = `flex items-center gap-4 ${flip ? "flex-row-reverse" : ""}`;
                return (
                  <li key={level.id} style={flip ? { paddingRight: offset } : { paddingLeft: offset }}>
                    {open ? (
                      <Link href={`/les/${level.id}`} className={row} aria-label={`${name}: ${level.title} (${state})`}>
                        {node}
                        {label}
                      </Link>
                    ) : (
                      <div className={row} data-locked>
                        {node}
                        {label}
                        <span className="sr-only">({state})</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      {account.status === "user" && (
        <footer className="px-4 text-center text-sm text-ink-muted">
          <p className="break-all">Ingelogd als {account.email}</p>
          <button
            type="button"
            className="textlink w-full"
            onClick={() => {
              // Captured before signing out, which resets the PostHog identity.
              posthog.capture("user_logged_out");
              void account.signOut();
            }}
          >
            Uitloggen
          </button>
        </footer>
      )}
    </main>
  );
}

const icon = { viewBox: "0 0 24 24", width: 28, height: 28, "aria-hidden": true } as const;
const CheckIcon = () => (
  <svg {...icon} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <path d="m5 13 4 4 10-10" />
  </svg>
);
const LockIcon = () => (
  <svg {...icon} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
const StarIcon = () => (
  <svg {...icon} fill="currentColor">
    <path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.5 5.8 21l1.4-7L2 9.3l7-.8z" />
  </svg>
);
