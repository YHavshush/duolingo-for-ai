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
      <span aria-hidden="true" className="text-lg leading-none text-accent-ink">
        ↻
      </span>
      <span className="mr-auto">Even opfrissen: {count} {count === 1 ? "vraag" : "vragen"}</span>
      <span className="text-accent-ink">Start</span>
    </Link>
  );
}
