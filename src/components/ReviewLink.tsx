"use client";

import Link from "next/link";
import { reviewSlots } from "@/lib/review";
import { useDevice } from "@/lib/store";

/** On the path, only on a day with something to repeat. */
export function ReviewLink({ day }: { day: string }) {
  const count = reviewSlots(useDevice().review, day).length;
  if (count === 0) return null;
  return (
    <Link href="/herhaling" className="opt rise mt-2 flex min-h-11 items-center gap-2 !py-1.5 text-sm font-extrabold">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-accent-ink" aria-hidden="true">
        <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L20 9.4M20 4v5.4h-5.4" />
      </svg>
      <span className="mr-auto">Even opfrissen: {count} {count === 1 ? "vraag" : "vragen"}</span>
      <span className="text-accent-ink">Start</span>
    </Link>
  );
}
