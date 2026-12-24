"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { levels } from "@/content/levels";
import { brand } from "@/config/brand";
import { canPlay, currentLevelId, GUEST_LEVEL_ID, isUnlocked, visibleStreak } from "@/lib/progress";
import { localDay } from "@/lib/game";
import { ALL_DONE, allDone, goalProgress, pathStreak, type Today } from "@/lib/moments";
import { isUnread, type Goal } from "@/lib/sync";
import { useDevice, useHydrated } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { Mascot } from "./Mascot";
import { BonusCards } from "./scene/BonusCards";
import { mascotLines } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { ReviewLink } from "./ReviewLink";
import { pathTitle } from "./pathTitles";
import { BuildBadge, Chest, Milestone, PATH_GAP, PATH_ROW, SectionScene, SHAPES, Trail } from "./PathArt";
import { Flame } from "./ui";

/** Section titles from the curriculum. */
const sections = ["Kennismaken met AI", "Goed vragen"];

/** Node centres as a share of the width: a zigzag with the same step on every row. */
const zigzag = [0.14, 0.3, 0.46, 0.62, 0.78, 0.62, 0.46, 0.3];
const place = (i: number) => zigzag[i % zigzag.length];

export function PathView() {
  const hydrated = useHydrated();
  const device = useDevice();
  const { progress, goal, today: practice } = device;
  const account = useAccount();

  // "Today" and saved progress only exist in the browser.
  const today = hydrated ? localDay() : null;
  const streak = today ? visibleStreak(progress, today) : 0;
  const current = currentLevelId(progress);
  const guest = account.status === "guest";
  const onPath = current !== null && canPlay(progress, current, guest);
  // A guest who is ready for the next level: it is the next step, behind an account.
  const accountStep = guest && current !== null && !onPath && isUnlocked(progress, current) ? current : null;
  const target = accountStep ?? (onPath ? current : null);
  const streakCard = today ? pathStreak(progress, today) : null;
  const finished = allDone(progress);
  const { currentRef, away } = useCurrentNode(hydrated ? target : null);
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 4, () => false);

  return (
    <main className="flex min-h-dvh flex-col pb-10">
      <header className={`sticky top-0 z-20 bg-bg px-4 py-3 ${scrolled ? "border-b-2 border-border shadow-md" : "border-b-2 border-transparent"}`}>
        <div className="flex items-center gap-2">
          <h1 className="mr-auto text-lg">{brand.name}</h1>
          <span className="pill" aria-label={`Reeks: ${streak} ${streak === 1 ? "dag" : "dagen"}`}>
            <Flame size={16} />
            {streak}
          </span>
          <span className="pill">{progress.xp} XP</span>
          <Link href="/account" aria-label="Account" className="pill grid h-11 w-11 flex-none place-items-center !px-0 text-accent-ink">
            <PersonIcon />
          </Link>
        </div>
        {today && goal && <GoalBar goal={goal} today={practice} day={today} />}
        {/* In the header, so it stays in view although the path opens further down. */}
        {!finished && streakCard && (
          <p className={`mt-2 flex items-center gap-2 text-xs font-extrabold leading-snug ${
              // On a low screen the review line takes its place: the pill above still counts the days.
              streakCard.kind === "comeback" ? "rise" : "short:has-[+a]:hidden"
            }`}>
            <Flame size={18} className="flex-none" />
            {streakCard.text}
          </p>
        )}
        {today && <ReviewLink day={today} />}
      </header>

      <div className="px-4">
        {/* Once the first lesson is done, the account step on the path itself asks. */}
        {guest && !progress.completed[GUEST_LEVEL_ID] && (
          <div className="card mt-2 mb-4 flex flex-col gap-2">
            {!onPath && <Mascot pose="carry" className="mx-auto h-20 w-20" decorative />}
            <p className="font-extrabold">Probeer level 0.1 zonder account.</p>
            <p className="text-sm text-ink-muted">Met een account bewaar je je voortgang en speel je verder.</p>
            <Link href="/aanmelden" className="btn btn-sec">
              Account maken
            </Link>
            <Link href="/inloggen" className="textlink text-sm">
              Inloggen
            </Link>
          </div>
        )}
        {account.saveFailed && (
          <div role="alert" className="card mt-2 mb-4 flex items-center gap-3 text-sm">
            <Mascot pose="oops" className="h-16 w-16 flex-none" decorative />
            <p>
              {isUnread(device)
                ? "Je voortgang ophalen lukt nu niet. Hij staat nog in je account. Ververs de pagina om het opnieuw te proberen."
                : "Opslaan in je account lukt nu niet. Je voortgang staat wel op dit apparaat."}
            </p>
          </div>
        )}
        {finished && (
          <div className="card mt-2 mb-4 flex items-center gap-3">
            <span className="chip chip-flame text-lg" aria-hidden="true">
              🏆
            </span>
            <p className="font-extrabold">{ALL_DONE}</p>
          </div>
        )}
      </div>

      {sections.map((title, section) => {
        const inSection = levels.filter((l) => l.section === section);
        // The outline each node is drawn with, so the trail can keep clear of it.
        const shapeOf = (l: (typeof levels)[number]) => {
          const done = progress.completed[l.id] !== undefined && !(guest && l.id !== GUEST_LEVEL_ID);
          if (l.id === accountStep || (onPath && l.id === current)) return l.kind === "check" ? SHAPES.currentChest : SHAPES.current;
          if (l.kind === "check") return done ? SHAPES.chestDone : SHAPES.chest;
          return SHAPES.node;
        };
        return (
          <section key={title} className="px-4" aria-labelledby={`sectie-${section}`}>
            <div className="mt-2">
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
                // Shorter on the current node: "Start · Sectie-check" breaks on a small phone.
                const startName = level.kind === "check" ? "Check" : name;
                const node =
                  level.kind === "check" ? (
                    <span className={`chest ${isCurrent ? "node-current" : ""}`}>
                      <Chest state={done && !needsAccount ? "done" : open || needsSignup ? "open" : "locked"} />
                    </span>
                  ) : (
                    <span
                      className={`node ${needsSignup ? "node-account" : open ? "" : "node-locked"} ${isCurrent ? "node-current" : ""}`}
                    >
                      {done && !needsAccount ? <CheckIcon /> : needsSignup ? <PersonIcon /> : open ? <PlayIcon /> : <LockIcon />}
                    </span>
                  );
                const label = (
                  <span className={`min-w-0 max-w-44 text-sm font-bold leading-tight ${labelRight ? "" : "text-right"}`}>
                    <small className={`block text-xs ${isCurrent ? "text-accent-ink" : "text-ink-muted"}`}>
                      {isCurrent && !needsSignup ? `Start · ${startName}` : name}
                    </small>
                    <span className="line-clamp-2">{pathTitle(level)}</span>
                    {needsSignup && <span className="pill mt-1 inline-flex text-xs text-accent-ink">Account nodig</span>}
                  </span>
                );
                // The robot stands behind the current node, or past the label when there is no room there.
                const robot = isCurrent && !needsSignup;
                const robotPastLabel = robot && Math.min(x, 1 - x) < 0.35;
                const robotRight = labelRight === robotPastLabel;
                const half = isCurrent ? 37 : 31;
                const build = level.puzzles.some((p) => p.kantoor.type === "bouw");
                // Every fourth row stands in the middle and has room beside it.
                const milestone = i % 4 === 2 && !robot;
                const row = `flex items-center gap-4 ${labelRight ? "" : "flex-row-reverse"}`;
                const rowStyle = {
                  height: PATH_ROW,
                  [labelRight ? "paddingLeft" : "paddingRight"]: `calc(${(labelRight ? x : 1 - x) * 100}% - ${half}px)`,
                  [labelRight ? "paddingRight" : "paddingLeft"]: robotPastLabel ? 64 : 0,
                };
                const content = (
                  <>
                    {build ? (
                      <span className="relative flex-none">
                        {node}
                        <BuildBadge />
                        <span className="sr-only">Met een bouwpuzzel.</span>
                      </span>
                    ) : (
                      node
                    )}
                    {label}
                  </>
                );
                return (
                  <li key={level.id} ref={level.id === target ? currentRef : undefined} className="relative">
                    {next && (
                      <Trail
                        from={x}
                        to={place(i + 1)}
                        // With the account bubble under this node, the dots start below the bubble.
                        fromShape={needsSignup ? null : shapeOf(level)}
                        toShape={shapeOf(next)}
                        walked={done && !needsAccount}
                      />
                    )}
                    {milestone && (
                      <span
                        className={`pointer-events-none absolute top-1 ${labelRight ? "left-1" : "right-1"} ${done ? "" : "opacity-60"}`}
                      >
                        <Milestone kind={section + (i - 2) / 4} />
                      </span>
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
                        aria-label={`${name}: ${pathTitle(level)} (${state}). ${mascotLines.signup}`}
                      >
                        <span className={row} style={rowStyle}>
                          {content}
                        </span>
                        <MascotSays pose="carry" line={mascotLines.signup} size="h-16 w-16" className="mt-4 justify-center" />
                      </Link>
                    ) : open ? (
                      <Link href={`/les/${level.id}`} className={row} style={rowStyle} aria-label={`${name}: ${pathTitle(level)} (${state})`}>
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

      {finished && <MascotSays layout="column" pose="proud" line="Tot de volgende levels!" size="h-32 w-32" />}

      {/* A scrim, so the button does not sit loose on top of nodes and labels. */}
      {away && target && (
        <div className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md bg-linear-to-t from-bg from-60% to-transparent px-4 pt-10 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Link href={accountStep ? `/aanmelden?next=/les/${target}` : `/les/${target}`} className="btn rise">
            Verder met {target.endsWith("check") ? "de sectie-check" : `level ${target}`}
          </Link>
        </div>
      )}
    </main>
  );
}

function onScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

/** Opens the path at the current level, and says when that level is out of view. */
function useCurrentNode(target: string | null) {
  const currentRef = useRef<HTMLLIElement>(null);
  const [away, setAway] = useState(false);

  useLayoutEffect(() => {
    const node = currentRef.current;
    if (!target || !node) return;
    let observer: IntersectionObserver | null = null;
    // After the router has set its own scroll position.
    const frame = requestAnimationFrame(() => {
      const box = node.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight * 0.85) node.scrollIntoView({ block: "center" });
      observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
      observer.observe(node);
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      setAway(false);
    };
  }, [target]);

  return { currentRef, away };
}

/** Today's practice time against the daily goal. */
function GoalBar({ goal, today, day }: { goal: Goal; today: Today | null; day: string }) {
  const { done, minutes, pct } = goalProgress(today, goal, day);
  return (
    <div className="mt-2 flex items-center gap-2 text-xs font-extrabold">
      <span className={done ? "text-success-ink" : "text-ink-muted"}>{done ? "Dagdoel gehaald ✓" : "Dagdoel"}</span>
      <span className="flex flex-1" aria-hidden="true">
        <span className={`track !h-2.5 !bg-border ${done ? "track-ok" : ""}`}>
          <i style={{ width: `${pct}%` }} />
        </span>
      </span>
      <span className="text-ink-muted" aria-label={`${minutes} van ${goal} minuten geoefend vandaag`}>
        {minutes}/{goal} min
      </span>
    </div>
  );
}

const icon = { viewBox: "0 0 24 24", width: 28, height: 28, "aria-hidden": true } as const;
const PersonIcon = () => (
  <svg {...icon} width={22} height={22} fill="currentColor">
    <circle cx="12" cy="7.5" r="4.5" />
    <path d="M3 21c0-5 4-7.5 9-7.5s9 2.5 9 7.5Z" />
  </svg>
);
// Drawn, not the "▶" character: a phone may show that as an emoji, and each font sets it at another height.
const PlayIcon = () => (
  <svg {...icon} fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
    <path d="M8 6v12l10.5-6Z" />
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
