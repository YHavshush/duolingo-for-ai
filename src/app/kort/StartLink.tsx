"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { withSource } from "@/lib/share";
import { START_LINK } from "@/lib/start";

const never = () => () => {};

/** "Begin gratis", which hands the visitor's ?via= on to the app. */
export function StartLink({ className }: { className: string }) {
  const search = useSyncExternalStore(never, () => window.location.search, () => "");
  return (
    <Link href={withSource(START_LINK, search)} className={className}>
      Begin gratis
    </Link>
  );
}
