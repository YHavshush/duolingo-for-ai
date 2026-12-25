"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { track } from "@/lib/analytics";
import { GUEST_LEVEL_ID } from "@/lib/progress";
import type { Persona } from "@/content/types";
import { FOCUS_LEVEL, FOCUSES, type Focus } from "@/lib/focus";
import { sourceOf } from "@/lib/share";
import { GOALS, type Goal } from "@/lib/sync";
import { readDevice, writeDevice } from "@/lib/store";
import { BenefitList } from "./BenefitList";
import type { Pose } from "./Mascot";
import { MascotSays } from "./MascotSays";
import { focusLabels, goalLabel, goalResults, personaLabels } from "./labels";
import { OptionIcon, type OptionIconName } from "./OptionIcon";
import { PlanScreen } from "./PlanScreen";
import { StatsNotice } from "./StatsNotice";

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
    pose: "think",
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

/** Welcome, three questions, what that gets you, then into the first lesson. No account needed. */
export function StartFlow({ onLeave }: { onLeave: () => void }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  // The tapped option stays lit for a moment, so the choice is seen before the screen changes.
  const [pressed, setPressed] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const leaving = useRef(false);
  useLayoutEffect(
    () => () => {
      leaving.current = false;
      clearTimeout(timer.current);
      setPressed(null);
      setStep(0);
    },
    [],
  );

  useEffect(() => {
    const via = sourceOf(window.location.search);
    track("start_viewed", via ? { via } : {});
  }, []);

  // Every step starts at the top, also when the one before it was scrolled on a small phone.
  // With braces: newer browsers return a promise from scrollTo, which React would take for a cleanup.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  // Every question is a step in the browser's history, so its back button goes to the previous one.
  useEffect(() => {
    const back = (event: PopStateEvent) => {
      if (leaving.current) return router.push(`/les/${GUEST_LEVEL_ID}`);
      clearTimeout(timer.current);
      setPressed(null);
      setStep((event.state as { question?: number } | null)?.question ?? 0);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [router]);

  function next() {
    const after = Math.min(step, questions.length) + 1;
    window.history.pushState({ question: after }, "");
    setStep(after);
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
    track("start_answered", { step: Math.min(step, questions.length), ...answer });
    next();
  }

  function start() {
    if (leaving.current) return;
    onLeave();
    writeDevice({ ...readDevice(), ...answers, onboarded: true });
    // Takes the questions and the plan out of the history first, so "back" from the lesson needs one tap.
    leaving.current = true;
    window.history.go(-(questions.length + 1));
  }

  if (step === 0) {
    return (
      <main className="flex min-h-dvh flex-col px-5 pt-8 pb-6 text-center short:pt-3 short:pb-2">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-4 snug:gap-2 short:gap-2">
          <div className="halo bounce">
            <MascotSays layout="column" pose="wave" line="Hoi! Zullen we oefenen?" size="h-40 w-40 snug:h-24 snug:w-24 short:h-20 short:w-20" />
          </div>
          <h1 className="text-3xl">{brand.name}</h1>
          <p className="text-lg text-balance">{brand.tagline}</p>
          <BenefitList />
        </div>
        <div className="dock">
          <button type="button" className="btn" onClick={next}>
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
    return <PlanScreen goal={answers.goal} focus={answers.focus ?? null} onBack={() => leaving.current || window.history.back()} onStart={start} />;
  }

  // A reload on the plan screen loses the answers; going back to its history entry then shows the last question.
  const at = Math.min(step, questions.length);
  const question = questions[at - 1];
  /** Picked before, seen again after going back. */
  const isChosen = (answer: Answers) => (Object.keys(answer) as (keyof Answers)[]).every((key) => answers[key] === answer[key]);
  // Right after the choice, say where it comes back.
  const goalLine = answers.focus === "snappen" ? "Daar beginnen we mee. Nu je tempo!" : answers.focus && `Dat doe je zelf in level ${FOCUS_LEVEL[answers.focus]}. Nu je tempo!`;
  const line = (at === 3 && goalLine) || question.line;
  return (
    <main className="flex min-h-dvh flex-col gap-6 px-5 pt-3 pb-6 snug:gap-2 snug:pb-3">
      <header className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Terug"
          className="grid h-12 w-11 cursor-pointer place-items-center text-2xl text-ink-muted"
          onClick={() => leaving.current || window.history.back()}
        >
          ←
        </button>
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
      <div key={at} className="rise my-auto flex flex-col gap-4 snug:gap-2">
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
              {o.detail && <small className="block text-sm text-ink-muted">{o.detail}</small>}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}
