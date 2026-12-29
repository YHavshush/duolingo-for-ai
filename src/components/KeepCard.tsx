"use client";

import { useLayoutEffect } from "react";
import { levels } from "@/content/levels";
import type { KeepCard as Card, Level } from "@/content/types";
import { keepColour, keepNumber } from "@/lib/keep";
import { useDevice } from "@/lib/store";
import { KeepIcon } from "./KeepIcon";
import { Mascot } from "./Mascot";
import { MoreBelow, useMoreBelow } from "./MoreBelow";
import { NextButton } from "./NextButton";
import { ShareButton } from "./ShareButton";
import { Explained } from "./ui";

/** The card of one level: its subject and the three things to remember. */
export function KeepCard({ level, card }: { level: Level; card: Card }) {
  const { persona } = useDevice();
  return (
    <article className={`light-island keep-card part-${keepColour(level)} flex w-full flex-col gap-3 p-4 short:gap-2 short:p-3`}>
      <div className="keep-art grid h-28 place-items-center short:h-20 [@media(max-height:680px)]:hidden">
        <Mascot pose="proud" className="h-26 w-26 short:h-19 short:w-19" decorative />
      </div>
      <h2 className="text-2xl text-white short:text-xl">{card.title}</h2>
      <ul className="flex flex-col gap-2 short:gap-1.5">
        {card.points.map(({ icon, text: written }) => {
          const text = typeof written === "string" ? written : written[persona];
          return (
            // The text flows around the icon, and each sentence starts on its own line, so a point is not one block.
            <li key={text} className="flow-root rounded-md bg-surface px-3.5 py-3 short:py-1.5">
              <KeepIcon name={icon} className="float-left mt-0.5 mr-3 h-7 w-7 text-accent-ink" />
              <div className="flex flex-col gap-1.5 leading-snug short:gap-1">
                {text.split(/(?<=\.)\s+/).map((sentence) => (
                  <Explained key={sentence} text={sentence} className="[&_span]:font-extrabold" />
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

/** Closes the lesson: what to keep, for everyone, also for who had it all right and skipped each "Waarom". */
export function NewCardScreen({ level, card, isNew, onNext }: { level: Level; card: Card; isNew: boolean; onNext: () => void }) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const { number, total } = keepNumber(level, levels);
  const more = useMoreBelow();
  return (
    <main className="flex min-h-dvh flex-col gap-4 overflow-x-clip px-5 pt-6 snug:gap-3 snug:pt-4 short:gap-3 short:pt-4">
      <div>
        <h1 className="text-2xl short:text-xl">{isNew ? "Nieuwe kaart!" : "Dit onthoud je"}</h1>
        <p className="text-sm font-bold text-ink-muted">
          Kaart {number} van {total}
        </p>
      </div>
      <div className="deal my-auto">
        <KeepCard level={level} card={card} />
      </div>
      {/* The soft edge only while something scrolls behind the button: else it fades the card. */}
      <div className={`dock ${more === "more" ? "" : "before:hidden"}`}>
        <MoreBelow />
        <NextButton onClick={onNext}>{isNew ? "Kaart bewaren" : "Verder"}</NextButton>
        <ShareButton />
      </div>
    </main>
  );
}
