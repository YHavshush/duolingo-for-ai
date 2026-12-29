"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { track } from "@/lib/analytics";
import { GUEST_LEVEL_ID } from "@/lib/progress";
import type { Persona } from "@/content/types";
import { FOCUSES, type Focus } from "@/lib/focus";
import { sourceOf } from "@/lib/share";
import { firstStep, showsLanding, skipsWelcome } from "@/lib/start";
import { GOALS, type Goal } from "@/lib/sync";
import { readDevice, writeDevice } from "@/lib/store";
import { useAccount } from "./AccountProvider";
import { BenefitList } from "./BenefitList";
import type { Pose } from "./Mascot";
import { MascotSays } from "./MascotSays";
import { focusLabels, goalLabel, goalResults, personaLabels } from "./labels";
import { OptionIcon, type OptionIconName } from "./OptionIcon";
import { PlanScreen } from "./PlanScreen";
import { StatsNotice } from "./StatsNotice";
import { useMoreBelow } from "./MoreBelow";

type Answers = { persona?: Persona; focus?: Focus; goal?: Goal };

const questions: { title: string; pose: Pose; line: string; options: { label: string; detail?: string; icon: OptionIconName; answer: Answers }[] }[] = [
  {
    title: "Wat past bij jou?",
    pose: "wave",
    line: "Eerst even kennismaken.",
    options: (["kantoor", "student"] as const).map((persona) => ({
      label: personaLabels[persona],
      icon: persona,
      answer: { persona },
    })),
  },
  {
    title: "Waar wil je AI voor gebruiken?",
    pose: "idle",
    line: "Kies wat jou het meest zou helpen.",
    options: FOCUSES.map((focus) => ({ label: focusLabels[focus], icon: focus, answer: { focus } })),
  },
  {
    title: "Hoeveel tijd wil je per dag oefenen?",
    pose: "proud",
    line: "Een klein beetje telt al!",
    options: GOALS.map((goal) => ({ label: goalLabel(goal), detail: goalResults[goal], icon: `goal-${goal}` as const, answer: { goal } })),
  },
];

/** What a history entry remembers, so a reload stays on its question with the answers given. */
const saved = () => window.history.state as { question?: number; answers?: Answers } | null;

type Props = { signedIn: boolean; onLeave: () => void; onDone: () => void };

/**
 * Three questions, what that gets you, then into the first lesson. No account needed. A new visitor
 * gets the landing page first, and the welcome screen only after deleting an account. Someone who
 * made an account without the questions starts at the first one, and goes to the path when there is
 * already something on it.
 */
export function StartFlow({ landing, ...props }: Props & { landing: ReactNode }) {
  const { deleted } = useAccount();
  // Only rendered in the browser, so reading the address needs no Suspense boundary and cannot mismatch.
  // Not window.location: after a tap on a link it still has the old address during this render.
  const skip = skipsWelcome(useSearchParams());
  if (showsLanding(skip, props.signedIn, deleted)) return landing;
  // Next keeps "/" and "/?start" alive as one page: each address gets a flow of its own.
  return <Flow key={String(skip)} skip={skip} {...props} />;
}

function Flow({ skip, signedIn, onLeave, onDone }: Props & { skip: boolean }) {
  const router = useRouter();
  const more = useMoreBelow();
  const account = useAccount();
  const fromLanding = skip && !signedIn;
  const first = firstStep(signedIn, signedIn && !!readDevice().personaAsked, skip);
  const [step, setStep] = useState(() => Math.max(first, saved()?.question ?? first));
  // An account already has a choice of examples: show it as the current one.
  const [answers, setAnswers] = useState<Answers>(() => saved()?.answers ?? (signedIn ? { persona: readDevice().persona } : {}));
  // The tapped option stays lit for a moment, so the choice is seen before the screen changes.
  const [pressed, setPressed] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const leaving = useRef<"lesson" | "path" | null>(null);
  useLayoutEffect(
    () => () => {
      leaving.current = null;
      clearTimeout(timer.current);
      setPressed(null);
      setStep(first);
    },
    [first],
  );

  // Only a first visit counts in the numbers of the start screen.
  useEffect(() => {
    if (signedIn) return;
    const via = sourceOf(window.location.search);
    track("start_viewed", { intro: !skip, ...(via && { via }) });
  }, [signedIn, skip]);

  // Every step starts at the top, also when the one before it was scrolled on a small phone.
  // With braces: newer browsers return a promise from scrollTo, which React would take for a cleanup.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  // Every question is a step in the browser's history, so its back button goes to the previous one.
  useEffect(() => {
    const back = (event: PopStateEvent) => {
      if (leaving.current === "lesson") return router.push(`/les/${GUEST_LEVEL_ID}`);
      if (leaving.current === "path") return onDone();
      clearTimeout(timer.current);
      setPressed(null);
      setStep((event.state as { question?: number } | null)?.question ?? first);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [router, first, onDone]);

  function next(given: Answers = answers) {
    const after = Math.min(step, questions.length) + 1;
    window.history.pushState({ question: after, answers: given }, "");
    setStep(after);
  }

  function back() {
    if (leaving.current) return;
    // Opened on the first question in a new tab, there is nothing to go back to.
    if (window.history.length > 1) window.history.back();
    else router.replace("/");
  }

  function pick(label: string, answer: Answers) {
    if (pressed || leaving.current) return;
    setPressed(label);
    timer.current = setTimeout(() => {
      setPressed(null);
      choose(answer);
    }, 250);
  }

  function choose(answer: Answers) {
    const all = { ...answers, ...answer };
    setAnswers(all);
    if (!signedIn) track("start_answered", { step: Math.min(step, questions.length), ...answer });
    // With levels already done there is no first level to announce.
    else if (answer.goal && Object.keys(readDevice().progress.completed).length > 0) return finish(all, "path");
    next(all);
  }

  function finish(all: Answers, to: "lesson" | "path") {
    if (leaving.current) return;
    onLeave();
    writeDevice({ ...readDevice(), ...all, onboarded: true });
    // Not the goal: saving fills it in only when the account has none, so a stored goal stays.
    if (signedIn) account.updateSettings({ persona: all.persona });
    // Takes the questions and the plan out of the history first, so "back" from the lesson needs one tap.
    leaving.current = to;
    window.history.go(first - step);
  }

  if (step === 0) {
    return (
      <main className="flex min-h-dvh flex-col px-5 pt-8 pb-6 text-center snug:pt-2 short:pb-2 lg:justify-center">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-4 snug:gap-2 snug:pb-1 short:gap-1! lg:flex-none">
          <div className="halo bounce snug:before:inset-x-[8%]!">
            <MascotSays layout="column" pose={account.deleted ? "idle" : "wave"} line={account.deleted ? "Je account is verwijderd." : "Hoi! Zullen we oefenen?"} size="h-40 w-40 snug:h-24 snug:w-24 short:h-20! short:w-20!" />
          </div>
          <h1 className="text-3xl short:leading-tight!">{brand.name}</h1>
          <p className="text-lg text-balance">{brand.tagline}</p>
          <BenefitList />
        </div>
        {/* The soft edge only while something scrolls behind the button: else it dims the card above. */}
        <div className={`dock ${more === "more" ? "" : "before:hidden"}`}>
          <button type="button" className="btn" onClick={() => next()}>
            Begin
          </button>
        </div>
        <Link href="/inloggen" className="textlink">
          Ik heb al een account
        </Link>
        <StatsNotice />
      </main>
    );
  }

  if (step > questions.length && answers.goal) {
    return <PlanScreen goal={answers.goal} focus={answers.focus ?? null} onBack={() => leaving.current || window.history.back()} onStart={() => finish(answers, "lesson")} />;
  }

  // Past the last question without a goal there is no plan to show: then the last question.
  const at = Math.min(step, questions.length);
  const question = questions[at - 1];
  /** Picked before, seen again after going back. */
  const isChosen = (answer: Answers) => (Object.keys(answer) as (keyof Answers)[]).every((key) => answers[key] === answer[key]);
  // Right after the choice, say where it comes back.
  const goalLine = answers.focus === "snappen" ? "Daar beginnen we mee. Nu je tempo!" : answers.focus && "Dat ga je hier zelf doen. Nu je tempo!";
  const line = (at === 3 && goalLine) || question.line;
  return (
    <main className="flex min-h-dvh flex-col gap-6 px-5 pt-3 pb-6 snug:gap-2 snug:pb-3">
      <header className="flex min-h-12 items-center gap-3">
        {/* The first question of an account has nothing before it; from the landing page it goes back there. */}
        {(at > first || fromLanding) && (
          <button
            type="button"
            aria-label="Terug"
            className="-ml-[3px] grid h-12 w-11 cursor-pointer items-center justify-items-start text-2xl text-ink-muted"
            onClick={back}
          >
            ←
          </button>
        )}
        <div
          className="track"
          role="progressbar"
          aria-label={`Vraag ${at} van ${questions.length}`}
          aria-valuenow={at}
          aria-valuemin={0}
          aria-valuemax={questions.length}
        >
          <i style={{ width: `${Math.max(((at - 1) / questions.length) * 100, 8)}%` }} />
        </div>
      </header>
      <div key={at} className="rise my-auto flex flex-col gap-4 snug:gap-3">
        <MascotSays
          pose={pressed ? "cheer" : question.pose}
          line={pressed ? "Goed gekozen!" : line}
          layout="column"
          size="h-40 w-40 snug:h-20 snug:w-20"
        />
        <h1 className="text-2xl">{question.title}</h1>
        {question.options.map((o) => (
          <button
            key={o.label}
            type="button"
            className="opt min-h-16 items-center text-lg snug:min-h-14"
            aria-pressed={pressed ? pressed === o.label : isChosen(o.answer)}
            onClick={() => pick(o.label, o.answer)}
          >
            <OptionIcon name={o.icon} />
            <span>
              {o.label}
              {o.detail && <small className="block text-sm text-pretty text-ink-muted">{o.detail}</small>}
            </span>
          </button>
        ))}
      </div>
      {/* The welcome screen tells a new visitor about measuring; whoever skips it is told here. */}
      {fromLanding && at === 1 && (
        <div className="text-center">
          <StatsNotice />
        </div>
      )}
    </main>
  );
}
