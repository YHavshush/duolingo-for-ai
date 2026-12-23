"use client";

import Link from "next/link";
import { useFound } from "@/lib/scene/found";
import { ROUND_IDS, ROUNDS, type RoundId } from "@/lib/scene/rounds";
import { useAccount } from "../AccountProvider";

const cards: Record<RoundId, { name: string; line: string }> = {
  taart: { name: "De taart", line: "Regel een taart voor Sanne. De robot doet precies wat je zegt." },
  maandag: { name: "Het maandagoverzicht", line: "Laat de robot je team bijpraten over de week." },
};

/** The bonus levels on the path. Locked for guests, like every level after 0.1. */
export function BonusCards() {
  const account = useAccount();
  const found = useFound();
  const guest = account.status === "guest";

  return (
    <section className="mb-8 flex flex-col gap-3" aria-labelledby="scene-bonus">
      <h3 id="scene-bonus" className="text-lg">
        Bonus: zo gezegd, zo gedaan
      </h3>
      {ROUND_IDS.map((id) => (
        <Link key={id} href={guest ? "/aanmelden" : `/bonus/${id}`} className="card flex items-center gap-3">
          <span className="flex flex-1 flex-col">
            <span className="font-extrabold">{cards[id].name}</span>
            <span className="text-sm">{cards[id].line}</span>
            <span className="text-sm font-bold text-ink-muted">
              {found[id].length} van {ROUNDS[id].endings.length} aflopen ontdekt
            </span>
            {guest && <span className="text-sm font-extrabold text-accent-ink">Op slot: maak eerst een account</span>}
          </span>
          {guest ? <LockIcon /> : <span aria-hidden="true" className="text-xl text-accent-ink">▶</span>}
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
