"use client";

import Link from "next/link";
import { useFound } from "@/lib/scene/found";
import { useDevice } from "@/lib/store";
import { cake } from "@/lib/scene/draw";
import { ROUND_IDS, ROUNDS, type RoundId } from "@/lib/scene/rounds";
import { useAccount } from "../AccountProvider";
import { PlayIcon } from "../icons";

const cards: Record<RoundId, { name: string; line: string; view: string; art: string }> = {
  taart: {
    name: "De taart",
    line: "Regel een taart voor Sanne. De robot doet precies wat je zegt.",
    view: "182 188 152 103",
    art: cake({ cake: true, taste: "cream", count: 7, text: "Sanne", noNuts: true }),
  },
  maandag: {
    name: "Maandagoverzicht",
    line: "Laat de robot je team bijpraten over de week.",
    view: "0 0 136 92",
    art: '<rect x="16" y="14" width="104" height="64" rx="8" fill="#17309e"/><rect x="22" y="20" width="92" height="52" rx="4" fill="#fff"/><path d="M32 32h34" stroke="#2348e0" stroke-width="6" stroke-linecap="round"/><path d="M32 46h68M32 59h52" stroke="#9fb0e6" stroke-width="6" stroke-linecap="round"/>',
  },
};

/** The bonus levels on the path. Locked for guests, like every level after 0.1. */
export function BonusCards() {
  const account = useAccount();
  const found = useFound();
  const thisDeviceOnly = !useDevice().inAccount && account.status === "user";
  const won = (id: RoundId) => found[id].includes("goed");
  const guest = account.status === "guest";

  return (
    <section className="mb-8 flex flex-col gap-3" aria-labelledby="scene-bonus">
      <h3 id="scene-bonus" className="text-lg">
        Bonus: zo gezegd, zo gedaan
      </h3>
      {ROUND_IDS.map((id) => (
        <Link key={id} href={guest ? "/aanmelden" : `/bonus/${id}`} className="card flex items-center gap-3">
          <svg
            viewBox={cards[id].view}
            className="h-12 w-17 flex-none rounded-md bg-accent-soft"
            aria-hidden="true"
            // Our own drawing, without anything a learner typed.
            dangerouslySetInnerHTML={{ __html: cards[id].art }}
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-extrabold">{cards[id].name}</span>
            <span className="text-sm">{cards[id].line}</span>
            <span className="text-sm font-bold text-ink-muted">
              {found[id].length} van {ROUNDS[id].endings.length} eindes{" "}
              {/* A narrow card breaks before these words, not inside them. */}
              {thisDeviceOnly ? <span className="whitespace-nowrap">op dit apparaat</span> : "gevonden"}
            </span>
            {won(id) && <span className="text-sm font-extrabold text-success-ink">✓ Gehaald</span>}
            {guest && <span className="text-sm font-extrabold text-accent-ink">Op slot: maak eerst een account</span>}
          </span>
          {guest ? <LockIcon /> : <span aria-hidden="true" className="grid h-11 w-11 flex-none place-items-center rounded-full bg-accent text-on-accent"><PlayIcon size={22} /></span>}
        </Link>
      ))}
    </section>
  );
}

const LockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width={24}
    height={24}
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    className="flex-none text-ink-muted"
  >
    <rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
