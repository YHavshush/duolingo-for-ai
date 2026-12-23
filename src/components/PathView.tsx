"use client";

import Link from "next/link";
import { levels } from "@/content/levels";
import { brand } from "@/config/brand";
import { canPlay, currentLevelId, GUEST_LEVEL_ID, isUnlocked, visibleStreak } from "@/lib/progress";
import { localDay } from "@/lib/game";
import { useDevice, useHydrated } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { Mascot } from "./Mascot";
import { BonusCards } from "./scene/BonusCards";
import { mascotLines } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { Chest, PATH_GAP, PATH_ROW, SectionScene, Trail } from "./PathArt";
import { Flame } from "./ui";

/** Section titles from the curriculum. */
const sections = ["Kennismaken met AI", "Goed vragen"];

/** Node centres as a share of the width: a zigzag with the same step on every row. */
const zigzag = [0.14, 0.3, 0.46, 0.62, 0.78, 0.62, 0.46, 0.3];
const place = (i: number) => zigzag[i % zigzag.length];

export function PathView() {
  const hydrated = useHydrated();
  const { progress } = useDevice();
  const account = useAccount();

  // "Today" and saved progress only exist in the browser.
  const today = hydrated ? localDay() : null;
  const streak = today ? visibleStreak(progress, today) : 0;
  const current = currentLevelId(progress);
  const guest = account.status === "guest";
  const onPath = current !== null && canPlay(progress, current, guest);
  // A guest who is ready for the next level: it is the next step, behind an account.
  const accountStep = guest && current !== null && !onPath && isUnlocked(progress, current) ? current : null;

  return (
    <main className="flex min-h-dvh flex-col pb-10">
      <header className="sticky top-0 z-10 flex items-center gap-2 bg-bg px-4 py-3">
        <h1 className="mr-auto text-lg">{brand.name}</h1>
        <span className="pill" aria-label={`Reeks: ${streak} ${streak === 1 ? "dag" : "dagen"}`}>
          <Flame size={16} />
          {streak}
        </span>
        <span className="pill">{progress.xp} XP</span>
        <Link href="/account" aria-label="Account" className="pill grid h-11 w-11 flex-none place-items-center !px-0 text-accent-ink">
          <PersonIcon />
        </Link>
      </header>

      <div className="px-4">
        {guest && (
          <div className="card mb-4">
            {!onPath && !accountStep && <Mascot pose="carry" className="mx-auto h-20 w-20" decorative />}
            <p className="font-extrabold">
              {progress.completed[GUEST_LEVEL_ID] ? "Bewaar je voortgang." : "Probeer level 0.1 zonder account."}
            </p>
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
          <div role="alert" className="card mb-4 flex items-center gap-3 text-sm">
            <Mascot pose="oops" className="h-16 w-16 flex-none" decorative />
            <p>Opslaan in je account lukt nu niet. Je voortgang staat wel op dit apparaat.</p>
          </div>
        )}
        {streak > 0 && (
          <div className="card mb-4 flex items-center gap-3">
            <Flame size={32} className="flex-none" />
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
            <div className="halo halo-wide mt-2">
              <div className="banner">
                <div className="mr-auto">
                  <p className="text-xs font-extrabold">Sectie {section}</p>
                  <h2 id={`sectie-${section}`} className="text-lg">
                    {title}
                  </h2>
                </div>
                <SectionScene section={section} />
              </div>
            </div>
            <ol className="my-7 flex flex-col" style={{ gap: PATH_GAP }}>
              {inSection.map((level, i) => {
                const done = progress.completed[level.id] !== undefined;
                const needsAccount = guest && level.id !== GUEST_LEVEL_ID;
                const open = canPlay(progress, level.id, guest);
                const needsSignup = level.id === accountStep;
                const isCurrent = needsSignup || (onPath && level.id === current);
                const x = place(i);
                const labelRight = x < 0.5;
                const next = inSection[i + 1];
                const state =
                  done && !needsAccount ? "klaar" : needsSignup ? "account nodig" : isCurrent ? "nu aan de beurt" : open ? "open" : "op slot";
                const name = level.kind === "check" ? "Sectie-check" : `Level ${level.id}`;
                const node =
                  level.kind === "check" ? (
                    <span className={`chest ${isCurrent ? "node-current" : ""}`}>
                      <Chest state={done && !needsAccount ? "done" : open || needsSignup ? "open" : "locked"} />
                    </span>
                  ) : (
                    <span className={`node ${open || needsSignup ? "" : "node-locked"} ${isCurrent ? "node-current" : ""}`}>
                      {done && !needsAccount ? <CheckIcon /> : open || needsSignup ? "▶" : <LockIcon />}
                    </span>
                  );
                const label = (
                  <span className={`min-w-0 max-w-40 text-sm font-bold leading-tight ${labelRight ? "" : "text-right"}`}>
                    <small className={`block text-xs ${isCurrent ? "text-accent-ink" : "text-ink-muted"}`}>
                      {isCurrent && !needsSignup ? `Start · ${name}` : name}
                    </small>
                    {level.title}
                    {needsSignup && <span className="pill mt-1 inline-flex text-xs text-accent-ink">Account nodig</span>}
                  </span>
                );
                // The robot stands behind the current node, or past the label when there is no room there.
                const robot = isCurrent && !needsSignup;
                const robotPastLabel = robot && Math.min(x, 1 - x) < 0.35;
                const robotRight = labelRight === robotPastLabel;
                const half = isCurrent ? 37 : 31;
                const row = `flex items-center gap-4 ${labelRight ? "" : "flex-row-reverse"}`;
                const rowStyle = {
                  height: PATH_ROW,
                  [labelRight ? "paddingLeft" : "paddingRight"]: `calc(${(labelRight ? x : 1 - x) * 100}% - ${half}px)`,
                  [labelRight ? "paddingRight" : "paddingLeft"]: robotPastLabel ? 64 : 0,
                };
                const content = (
                  <>
                    {node}
                    {label}
                  </>
                );
                return (
                  <li key={level.id} className="relative">
                    {next && (
                      <Trail
                        from={x}
                        to={place(i + 1)}
                        walked={done && !needsAccount}
                        rise={needsSignup ? 0 : PATH_ROW / 2}
                      />
                    )}
                    {robot && (
                      <Mascot
                        pose="wave"
                        decorative
                        className={`pointer-events-none absolute top-1/2 h-20 w-16 -translate-y-1/2 ${robotRight ? "right-0" : "left-0"}`}
                      />
                    )}
                    {needsSignup ? (
                      <Link
                        href={`/aanmelden?next=/les/${level.id}`}
                        className="block"
                        aria-label={`${name}: ${level.title} (${state}). ${mascotLines.signup}`}
                      >
                        <span className={row} style={rowStyle}>
                          {content}
                        </span>
                        <MascotSays pose="carry" line={mascotLines.signup} size="h-16 w-16" className="mt-4 justify-center" />
                      </Link>
                    ) : open ? (
                      <Link href={`/les/${level.id}`} className={row} style={rowStyle} aria-label={`${name}: ${level.title} (${state})`}>
                        {content}
                      </Link>
                    ) : (
                      <div className={row} style={rowStyle} data-locked>
                        {content}
                        <span className="sr-only">({state})</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            {section === 0 && <BonusCards />}
          </section>
        );
      })}

      {levels.every((l) => progress.completed[l.id] !== undefined) && (
        <MascotSays layout="column" pose="proud" line="Alle levels gehaald!" size="h-32 w-32" />
      )}
    </main>
  );
}

const icon = { viewBox: "0 0 24 24", width: 28, height: 28, "aria-hidden": true } as const;
const PersonIcon = () => (
  <svg {...icon} width={22} height={22} fill="currentColor">
    <circle cx="12" cy="7.5" r="4.5" />
    <path d="M3 21c0-5 4-7.5 9-7.5s9 2.5 9 7.5Z" />
  </svg>
);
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
