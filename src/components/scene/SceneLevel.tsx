"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { addFound, bonusVisit, readFound, useFound } from "@/lib/scene/found";
import { FLAWLESS, ROUNDS, type Outcome, type Round, type RoundId } from "@/lib/scene/rounds";
import { useHydrated } from "@/lib/store";
import { useAccount } from "../AccountProvider";
import { useDevice } from "@/lib/store";
import { paintRest, part, type Stage } from "./paint";
import { perform } from "./perform";
import styles from "./scene.module.css";
import { Show } from "./show";
import { tune } from "./tone";

/** A bonus level. Like every level after 0.1, it needs an account. */
export function SceneLevel({ roundId }: { roundId: RoundId }) {
  const hydrated = useHydrated();
  const account = useAccount();
  // Next keeps a left page alive (hidden): coming back starts a new game.
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((v) => v + 1), []);

  if (!hydrated || account.status === "loading") return <Gate title="Even laden…" />;
  if (account.status === "guest") {
    return (
      <Gate title="Maak eerst een account" text="Level 0.1 kun je zonder account proberen. Voor de rest heb je een account nodig.">
        <Link href="/aanmelden" className="btn">
          Account maken
        </Link>
        <Link href="/inloggen" className="textlink">
          Ik heb al een account
        </Link>
      </Gate>
    );
  }
  return <Scene key={`${roundId}-${visit}`} round={ROUNDS[roundId]} />;
}

function Gate({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
      <h1 className="text-xl">{title}</h1>
      {text && <p>{text}</p>}
      {children}
    </main>
  );
}

type Report = { outcome: Outcome; order: string; fresh: string | undefined };

function Scene({ round }: { round: Round }) {
  const account = useAccount();
  const thisDeviceOnly = !useDevice().inAccount;
  const uid = useId().replace(/[^\w-]/g, "");
  const found = useFound()[round.id];
  const [text, setText] = useState(round.start);
  const [say, setSay] = useState({ text: round.ask, thinking: false });
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  /** Mistakes in the last finished attempt. */
  const [lastMistakes, setLastMistakes] = useState<number | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  /** The learner's own assignment, kept when "iets geks" replaces it. */
  const [mine, setMine] = useState<string | null>(null);

  const textRef = useRef<HTMLTextAreaElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  /** The run that is playing now. */
  const showRef = useRef<Show | null>(null);
  /** The outcome that the picture shows. */
  const lastRef = useRef<Outcome | null>(null);

  const stage = (): Stage => ({ frame: frameRef.current!, svg: svgRef.current!, bubble: bubbleRef.current! });

  useEffect(() => {
    bonusVisit.open = true;
  }, []);

  // After a run with mistakes the first one comes wholly into view, above the fixed button. On a wide
  // screen also the robot's tip, where the screen holds both: on a phone that takes the clock away.
  const firstWrong = useRef<HTMLLIElement>(null);
  const tip = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const wrong = firstWrong.current;
    if (!wrong || !tip.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The tip's scroll margin is the room of the button.
    const room = window.innerHeight - parseFloat(getComputedStyle(tip.current).scrollMarginBottom);
    const both =
      matchMedia("(min-width: 64rem)").matches && tip.current.getBoundingClientRect().bottom - wrong.getBoundingClientRect().top <= room;
    (both ? tip.current : wrong).scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [report]);

  // Draws the still picture. Leaving stops a run.
  useLayoutEffect(() => {
    paintRest(
      { frame: frameRef.current!, svg: svgRef.current!, bubble: bubbleRef.current! },
      round,
      lastRef.current,
      uid,
    );
    return () => {
      if (!showRef.current) return;
      showRef.current.cancel();
      showRef.current = null;
      setBusy(false);
      setSay({ text: round.ask, thinking: false });
    };
  }, [round, uid]);

  async function run(value: string) {
    if (showRef.current) return;
    const order = value.trim();
    if (!order) {
      setSay({ text: "Ik hoor niks. Typ eerst een opdracht.", thinking: false });
      return;
    }
    const show = new Show(matchMedia("(prefers-reduced-motion: reduce)").matches);
    showRef.current = show;
    lastRef.current = null;
    setBusy(true);
    setReport(null);
    setCopied(null);
    const outcome = round.play(order);
    (document.activeElement as HTMLElement | null)?.blur();
    frameRef.current?.scrollIntoView({ behavior: show.still ? "auto" : "smooth", block: "start" });

    // Does not return when the run is cancelled.
    await perform({
      show,
      stage: stage(),
      round,
      outcome,
      uid,
      say: (said, thinking = false) => setSay({ text: said, thinking }),
    });

    // One new ending per attempt.
    const known = readFound()[round.id];
    const fresh = outcome.endings.find((id) => !known.includes(id));
    if (fresh) {
      addFound(round.id, fresh);
      account.saveEnding();
    }
    showRef.current = null;
    lastRef.current = outcome;
    setLastMistakes(outcome.mistakes);
    track("bonus_played", { round: round.id, mistakes: outcome.mistakes });
    setReport({ outcome, order, fresh });
    setBusy(false);
  }

  function changeText(next: string) {
    const news = round.facts.findLast((f) => f.has(next) && !f.has(text));
    setText(next);
    if (!news || showRef.current) return;
    setSay({ text: news.said, thinking: false });
    tune([660, 880], 0.07, 0.1);
    if (!lastRef.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      part(svgRef.current!, "bob")?.animate(
        [{ transform: "none" }, { transform: "translateY(-9px)" }, { transform: "none" }],
        { duration: 240 },
      );
    }
  }

  async function copy(order: string) {
    try {
      await navigator.clipboard.writeText(order);
      setCopied("Gekopieerd");
    } catch {
      setCopied("Kopiëren lukt niet, selecteer je opdracht");
    }
  }

  /** To the text field, which can be far below the stage. */
  function toField() {
    textRef.current?.focus({ preventScroll: true });
    textRef.current?.labels[0]?.scrollIntoView({ block: "start" });
  }

  const played = lastMistakes !== null;
  const won = lastMistakes === 0;

  const facts = (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg">Dit weet jij, maar de robot niet</h2>
      <p className="text-sm">
        {round.facts.every((fact) => fact.has(text)) ? "Alles staat er nu in." : "Tik op wat je erbij wilt zetten, of typ het zelf."}
      </p>
      {round.facts.map((fact) => {
        const done = fact.has(text);
        return (
          <button
            key={fact.label}
            type="button"
            className="opt opt-small disabled:border-transparent disabled:bg-success-soft disabled:text-success-ink disabled:shadow-none"
            disabled={done}
            onClick={() => changeText(`${text.trim()} ${fact.add}`.trim())}
          >
            {done ? "✓ " : "+ "}
            {(done && fact.shown?.(text)) || fact.label}
          </button>
        );
      })}
    </section>
  );

  return (
    // Tighter on a low phone, so that the robot under the stage's free wall is whole.
    <main className="flex min-h-dvh flex-col gap-4 px-4 pt-3 pb-10 snug:gap-3 snug:pt-1">
      <header className="flex items-center gap-2">
        <Link href="/" aria-label="Terug naar het pad" className="grid h-12 w-11 flex-none place-items-center text-2xl text-ink-muted">
          ←
        </Link>
        <div>
          <p className="eyebrow">Bonus · {round.title}</p>
          <h1 className="text-xl">Zo gezegd, zo gedaan</h1>
        </div>
      </header>
      <p>{round.intro}</p>

      <div ref={frameRef} className={styles.stage} onClick={() => showRef.current?.skip()}>
        <svg
          ref={svgRef}
          className={styles.scene}
          viewBox={`0 ${-round.up} 400 ${360 + round.up}`}
          role="img"
          aria-label="Kantoor met een blauwe robot en een team collega's"
        />
        {/* The robot's balloon stays in view when the page scrolls past the top of the drawing. */}
        <div className={styles.sayTrack}>
          <div
            // With the result on screen it would lie over the clock and the calendar: there it stays put.
            className={`${styles.bubble} ${styles.say} ${say.thinking ? styles.think : ""} ${report && round.id === "taart" ? styles.stay : ""}`}
            role="status"
            hidden={!say.text}
          >
            {say.text}
          </div>
        </div>
        <div ref={bubbleRef} className={`${styles.bubble} ${styles.reaction}`} hidden />
        {/* Before the first run, on the free wall: on a phone the field starts under the screen. */}
        {!played && !busy && (
          <button
            type="button"
            className={styles.write}
            // Height 80 of the drawing is free wall in both rounds.
            style={{ top: `${((80 + round.up) / (360 + round.up)) * 100}%` }}
            onClick={toField}
          >
            Typ je opdracht <span aria-hidden="true">↓</span>
          </button>
        )}
        {/* The tap reaches the stage, which skips. */}
        {busy && (
          <button type="button" className={styles.skip}>
            Doorspoelen
          </button>
        )}
      </div>

      {report && !report.outcome.mistakes && (
        <section className="flex flex-col gap-3 rounded-lg bg-accent p-5 text-on-accent">
          <h2 className="text-xl">{round.win.title}</h2>
          <p>{round.win.text}</p>
          {round.win.next ? (
            <Link href={`/bonus/${round.win.next}`} className="btn btn-sec">
              {round.win.button}
            </Link>
          ) : (
            <>
              <button type="button" className="btn btn-sec" onClick={() => copy(report.order)}>
                {copied ?? round.win.button}
              </button>
              <Link href="/" className="textlink text-on-accent">
                Terug naar het pad
              </Link>
            </>
          )}
        </section>
      )}

      {report && <Score round={round} report={report} firstWrong={firstWrong} tip={tip} />}

      {report && !won && (
        // Soft edge, so a card behind the bar never looks cut off.
        <div className="sticky bottom-0 z-10 -mx-4 -mt-3 bg-bg px-4 pt-2 pb-3 snug:-mt-2 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-3.5 before:bg-linear-to-t before:from-bg before:to-transparent">
          <button type="button" className="btn btn-sec" onClick={toField}>
            {/* Wrong, but nothing left to guess: then something has to change, not be added. */}
            {report.outcome.guesses.length ? "Vul je opdracht aan" : "Pas je opdracht aan"}
          </button>
        </div>
      )}

      <label className="flex scroll-mt-4 flex-col gap-1.5 font-extrabold">
        Jouw opdracht
        <span className="text-sm font-normal">
          {won && text.trim() === report?.order
            ? "Hiermee hoefde de robot niets te gokken."
            : played
              ? report && !report.outcome.guesses.length
                ? "Pas je opdracht aan en kijk of het beter gaat."
                : "Zet erbij wat de robot moest gokken."
              : "Geef hem zo door en kijk wat er gebeurt, of vul hem eerst aan."}
        </span>
        <textarea
          ref={textRef}
          className="input min-h-40 resize-y [field-sizing:content]"
          maxLength={500}
          value={text}
          onChange={(e) => changeText(e.target.value)}
        />
      </label>
      {played && facts}
      <button type="button" className={`btn ${won ? "btn-sec" : ""}`} disabled={busy} onClick={() => run(text)}>
        {lastMistakes === null ? "Geef de opdracht" : lastMistakes ? "Probeer opnieuw" : "Nog een keer"}
      </button>

      {!played && facts}

      {played && (
        <>
          <section className="flex flex-col gap-2">
            <h2 className="text-lg">Of probeer iets geks</h2>
            <div className="flex flex-wrap gap-3">
              {round.presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="opt opt-small w-auto"
                  onClick={() => {
                    if (showRef.current) return;
                    if (!round.presets.some((p) => p.text === text)) setMine(text);
                    changeText(preset.text);
                    void run(preset.text);
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {mine !== null && mine !== text && (
              <button type="button" className="textlink" disabled={busy} onClick={() => changeText(mine)}>
                Zet mijn eigen opdracht terug
              </button>
            )}
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-lg">
              {found.length} van {round.endings.length} eindes {thisDeviceOnly ? "op dit apparaat" : "gevonden"}
            </h2>
            <p className="text-sm">Per keer vind je hoogstens één nieuw einde. Andere fouten geven andere eindes.</p>
            <ul className="grid grid-cols-2 gap-2">
              {round.endings.map((ending) => {
                const got = found.includes(ending.id);
                const look = !got
                  ? "border-dashed border-border text-ink-muted"
                  : `bg-surface-2 font-extrabold ${ending.id === report?.fresh ? "border-flame" : "border-transparent"}`;
                return (
                  <li key={ending.id} className={`flex items-center rounded-md border-2 px-3 py-2 text-sm leading-snug ${look}`}>
                    <span className="sr-only">{got ? "Gevonden: " : "Nog niet gevonden: "}</span>
                    {got ? ending.name : ending.hint}
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}

      <p className="text-sm text-ink-muted">
        De robot leest je tekst met vaste regels, niet met AI. Een ongewone zin kan hij missen.
      </p>
    </main>
  );
}

/** What went wrong and right, with the robot's own tip. */
function Score({
  round,
  report,
  firstWrong,
  tip,
}: {
  round: Round;
  report: Report;
  firstWrong: React.Ref<HTMLLIElement>;
  tip: React.Ref<HTMLParagraphElement>;
}) {
  const { rows, mistakes } = report.outcome;
  const wrong = rows.filter((r) => !r.ok);
  const right = rows.filter((r) => r.ok);
  const title = mistakes === 0 ? "Precies zoals bedoeld" : mistakes === 1 ? "1 ding ging mis" : `${mistakes} dingen gingen mis`;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg">{title}</h2>
      <ul className="flex flex-col gap-3">
        {wrong.map((row, i) => (
          <li
            key={row.key}
            ref={i ? undefined : firstWrong}
            className={`${styles.row} scroll-mb-24 grid grid-cols-[92px_1fr] gap-2.5 rounded-md bg-error-soft px-3 py-2`}
            style={{ animationDelay: `${i * 110}ms` }}
          >
            <b className="font-extrabold text-error-ink">{row.key}</b>
            <span>{row.text}</span>
          </li>
        ))}
        {right.length > 0 && (
          <li
            className={`${styles.row} rounded-md bg-success-soft px-3 py-2 font-extrabold text-success-ink`}
            style={{ animationDelay: `${wrong.length * 110}ms` }}
          >
            Dit zat goed: {right.map((r) => r.key.toLowerCase()).join(", ")}
          </li>
        )}
      </ul>
      <p ref={tip} className="card scroll-mb-24">
        <b className="block text-sm font-extrabold text-accent-ink">Tip van de robot</b>
        {wrong.length ? (wrong[0].tip ?? round.tips[wrong[0].key]) : FLAWLESS}
      </p>
    </section>
  );
}
