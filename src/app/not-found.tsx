import type { Metadata } from "next";
import Link from "next/link";
import { EnsureTheme } from "@/components/EnsureTheme";
import { Mascot } from "@/components/Mascot";

export const metadata: Metadata = { title: "Pagina niet gevonden" };

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4 px-5 text-center">
      <EnsureTheme />
      <Mascot pose="think" className="mx-auto h-40 w-40" decorative />
      <h1 className="text-2xl">Deze pagina bestaat niet</h1>
      <p>Misschien is de link oud of zit er een tikfout in.</p>
      <Link href="/" className="btn">
        Naar het pad
      </Link>
    </main>
  );
}
