"use client";

import { CrashScreen } from "@/components/CrashScreen";

export default function ErrorPage({ error }: { error: unknown }) {
  return <CrashScreen error={error} where="screen" />;
}
