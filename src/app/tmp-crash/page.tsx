import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";

async function Boom(): Promise<ReactNode> {
  await connection();
  throw new RangeError("tijdelijke test");
}

export default function TmpCrashPage() {
  return (
    <Suspense fallback={null}>
      <Boom />
    </Suspense>
  );
}
