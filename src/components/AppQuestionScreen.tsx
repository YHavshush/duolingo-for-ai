"use client";

import { useLayoutEffect, useState } from "react";
import type { Level } from "@/content/types";
import { rememberAssistant } from "@/lib/assistant";
import { MascotSays } from "./MascotSays";

/** Ungraded question (which assistant will you use), its own step after the result; remembered on this device. */
export function AppQuestionScreen({ question, onNext }: { question: NonNullable<Level["appQuestion"]>; onNext: () => void }) {
  const [first, setFirst] = useState<string | null>(null);
  const [second, setSecond] = useState<string | null>(null);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const options = (list: string[], chosen: string | null, pick: (o: string) => void) => (
    <div className="grid grid-cols-2 gap-3">
      {list.map((o) => (
        <button key={o} type="button" className="opt opt-small" aria-pressed={chosen === o} onClick={() => pick(o)}>
          {o}
        </button>
      ))}
    </div>
  );

  return (
    <main className="flex min-h-dvh flex-col gap-4 px-5 pt-6 pb-6">
      <div className="my-auto flex flex-col gap-4">
        <MascotSays pose="wave" line="Nog één vraagje." size="h-24 w-24" />
        <h1 className="text-xl">{question.question}</h1>
        {options(question.options, first, (o) => {
          setFirst(o);
          rememberAssistant(o, second);
        })}
        {first && (
          <div className="rise flex flex-col gap-3">
            <h2 className="text-lg">{question.followUp.question}</h2>
            {options(question.followUp.options, second, (o) => {
              setSecond(o);
              rememberAssistant(first, o);
            })}
          </div>
        )}
      </div>
      <button type="button" className={first ? "btn" : "btn btn-sec"} onClick={onNext}>
        {first ? "Verder" : "Overslaan"}
      </button>
    </main>
  );
}
