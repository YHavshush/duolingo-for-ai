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
import { bonusVisit } from "@/lib/scene/found";
import { BonusCards } from "./scene/BonusCards";
import { Icon, PlayIcon } from "./icons";
import { mascotLines } from "./mascotLines";
import { MascotSays } from "./MascotSays";
import { ReviewLink } from "./ReviewLink";
import { pathTitle } from "./pathTitles";
import { BuildBadge, Chest, Hills, PATH_GAP, PATH_ROW, Ribbon, View } from "./PathArt";
import { Flame } from "./ui";

/** Section titles from the curriculum. */
const sections = ["Kennismaken met\u00a0AI", "Goed vragen"];

/** Node centres as a share of the width: left and right in turn, so the ribbon swings. */
const swing = [0.29, 0.64, 0.33, 0.61, 0.3, 0.63];
const place = (i: number) => swing[i % swing.length];

/** The light over a section: four kinds that repeat (globals.css). */
const light = (section: number) => `light-${section % 4}`;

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
  const inView = useSyncExternalStore(onScroll, sectionInView, () => 0);

  return (
    <main className="light-0 relative isolate flex min-h-dvh flex-col">
      <div className="absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 bg-(--sky)" aria-hidden="true" />
      <header className={`sticky top-0 z-20 px-4 py-3 ${light(inView)}`}>
        {/* As wide as the window, in the colour of the sky below it. */}
        <div
          className={`absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 border-b-2 bg-(--sky) transition-colors ${scrolled ? "border-(--edge) shadow-md" : "border-transparent"}`}
          aria-hidden="true"
        />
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
        {today && goal && <GoalBar goal={goal} today={practice} day={today} thisDeviceOnly={account.status === "user" && !device.inAccount} />}
        {/* In the header, so it stays in view although the path opens further down. */}
        {!finished && streakCard && (
          <p className={`mt-2 flex items-center gap-2 text-sm font-extrabold leading-snug ${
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
          <div className="card mt-2 mb-4 flex flex-col gap-2 !pb-1">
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
            <span className="chip chip-flame" aria-hidden="true">
              <Icon name="cup" />
            </span>
            <p className="font-extrabold">{ALL_DONE}</p>
          </div>
        )}
      </div>

      {sections.map((title, section) => {
        const inSection = levels.filter((l) => l.section === section);
        const isDone = (id: string) => progress.completed[id] !== undefined && !(guest && id !== GUEST_LEVEL_ID);
        const currentIndex = inSection.findIndex((l) => l.id === target);
        const reached = inSection.findLastIndex((l) => l.id === target || canPlay(progress, l.id, guest));
        return (
          <section
            key={title}
            className={`relative isolate pt-2 pb-12 ${light(section)} ${section === sections.length - 1 ? "flex-1" : ""}`}
            aria-labelledby={`sectie-${section}`}
            data-section={section}
          >
            <Hills first={section === 0} />
            <div className="relative z-1 px-4">
              <div className="banner">
                <div className="mr-auto">
                  <p className="text-sm font-extrabold">Sectie {section}</p>
                  <h2 id={`sectie-${section}`} className="text-lg">
                    {title}
                  </h2>
                </div>
                <p className="px-2 font-display text-lg font-semibold whitespace-nowrap">
                  {inSection.filter((l) => isDone(l.id)).length} van {inSection.length}
                  <span className="sr-only"> levels klaar</span>
                </p>
              </div>
            </div>
            <div className="relative my-8">
            <Ribbon
              places={inSection.map((_, i) => place(i))}
              reached={reached}
              current={currentIndex < 0 ? null : { index: currentIndex, chest: inSection[currentIndex].kind === "check" }}
            />
            {/* The sun: on the right, beside level 2, or left of level 1 when the robot stands there. */}
            <span className={`absolute ${currentIndex === 1 && !accountStep ? "top-0 left-3" : "top-20 right-3"} h-17 w-17 rounded-full bg-(--sun)`} aria-hidden="true" />
            <ol className="relative flex flex-col" style={{ gap: PATH_GAP }}>
              {inSection.map((level, i) => {
                const done = progress.completed[level.id] !== undefined;
                const needsAccount = guest && level.id !== GUEST_LEVEL_ID;
                const open = canPlay(progress, level.id, guest);
                const needsSignup = level.id === accountStep;
                const isCurrent = needsSignup || (onPath && level.id === current);
                const x = place(i);
                const labelRight = x < 0.5;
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
                  <span className={`min-w-0 max-w-44 text-sm font-bold leading-tight text-balance ${labelRight ? "" : "text-right"} ${isCurrent ? "mx-1" : ""}`}>
                    <small className={`block text-sm ${isCurrent ? "text-accent-ink" : "text-ink-muted"}`}>
                      {isCurrent && !needsSignup ? (
                        <>
                          Start · <span className="whitespace-nowrap">{startName}</span>
                        </>
                      ) : (
                        name
                      )}
                    </small>
                    <span className="line-clamp-3">{pathTitle(level)}</span>
                  </span>
                );
                // The robot stands on the right: past the label, or beside a node on that side.
                const robot = isCurrent && !needsSignup;
                const half = isCurrent ? 37 : 31;
                const build = level.puzzles.some((p) => p.kantoor.type === "bouw");
                const row = `flex items-center gap-4 ${labelRight ? "" : "flex-row-reverse"}`;
                const rowStyle = {
                  height: PATH_ROW,
                  [labelRight ? "paddingLeft" : "paddingRight"]: `calc(${(labelRight ? x : 1 - x) * 100}% - ${half}px)`,
                  [labelRight ? "paddingRight" : "paddingLeft"]: labelRight && robot ? 72 : 12,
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
                    {/* Beside a node that stands on the other side; the robot goes first. */}
                    {i === 2 && <View section={section} side="left" />}
                    {i === (currentIndex === 7 ? 9 : 7) && <View section={section} side="right" />}
                    {robot && (
                      <Mascot
                        pose="wave"
                        decorative
                        className="pointer-events-none absolute top-1/2 right-2 h-20 w-16 -translate-y-1/2"
                      />
                    )}
                    {needsSignup ? (
                      <Link
                        href={`/aanmelden?next=/les/${level.id}`}
                        className="block"
                        aria-label={`${name}: ${pathTitle(level)} (${state}). ${mascotLines.signup}. Account maken`}
                      >
                        <span className={row} style={rowStyle}>
                          {content}
                        </span>
                        {/* On a card, so the ribbon passes behind it. */}
                        <span className="card mx-4 mt-6 block">
                          <MascotSays pose="carry" line={mascotLines.signup} size="h-16 w-16" />
                          <span className="btn mt-4">Account maken</span>
                        </span>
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
            </div>
            {section === 0 && (
              <div className="px-4">
                <BonusCards />
              </div>
            )}
            {finished && section === sections.length - 1 && (
              <MascotSays layout="column" pose="proud" line="Tot de volgende levels!" size="h-32 w-32" />
            )}
          </section>
        );
      })}

      {/* A bar, so the button does not sit loose on top of nodes and labels. At the end of the path it stays below the last level. */}
      {away && target && (
        <div className="sticky bottom-0 z-10 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 border-t-2 border-(--edge) bg-surface" aria-hidden="true" />
          <Link href={accountStep ? `/aanmelden?next=/les/${target}` : `/les/${target}`} className="btn">
            {accountStep
              ? "Account maken"
              : `${progress.xp ? "Verder met" : "Start"} ${target.endsWith("check") ? "de sectie-check" : `level ${target}`}`}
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

/** The section under the header. */
function sectionInView(): number {
  const edge = document.querySelector("main > header")?.getBoundingClientRect().bottom ?? 0;
  const passed = [...document.querySelectorAll<HTMLElement>("[data-section]")].filter((el) => el.getBoundingClientRect().top < edge);
  return Number(passed.at(-1)?.dataset.section ?? 0);
}

/** Opens the path at the current level, and says when that level is out of view. */
function useCurrentNode(target: string | null) {
  const currentRef = useRef<HTMLLIElement>(null);
  const [away, setAway] = useState(false);

  useLayoutEffect(() => {
    const node = currentRef.current;
    let observer: IntersectionObserver | null = null;
    // After the router has set its own scroll position.
    const frame = requestAnimationFrame(() => {
      const bonus = bonusVisit.open && document.getElementById("scene-bonus")?.parentElement;
      if (bonus) {
        bonusVisit.open = false;
        bonus.scrollIntoView({ block: "center" });
      }
      // No node to go to once every level is done.
      if (!target || !node) return;
      const box = node.getBoundingClientRect();
      if (bonus) setAway(box.bottom < 0 || box.top > window.innerHeight);
      else if (box.top < 0 || box.bottom > window.innerHeight) node.scrollIntoView({ block: "center" });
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

/**
 * Today's practice time against the daily goal. While the account cannot hold it, a signed-in
 * player, whose XP and streak do follow the account, is told it counts this device.
 */
function GoalBar({ goal, today, day, thisDeviceOnly }: { goal: Goal; today: Today | null; day: string; thisDeviceOnly: boolean }) {
  const { done, minutes, pct } = goalProgress(today, goal, day);
  const here = thisDeviceOnly ? " op dit apparaat" : "";
  return (
    <div className="mt-2 flex items-center gap-2 text-sm font-extrabold">
      <span className={`whitespace-nowrap ${done ? "text-success-ink" : "text-ink-muted"}`}>{done ? "Dagdoel gehaald ✓" : `Dagdoel${here}`}</span>
      <span className="flex flex-1" aria-hidden="true">
        <span className={`track !h-2.5 !bg-border ${done ? "track-ok" : ""}`}>
          {pct > 0 && <i style={{ width: `${pct}%` }} />}
        </span>
      </span>
      <span className="whitespace-nowrap text-ink-muted" aria-label={`${minutes} van ${goal} minuten geoefend vandaag${here}`}>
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
