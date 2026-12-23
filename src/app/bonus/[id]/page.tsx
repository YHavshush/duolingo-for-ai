import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SceneLevel } from "@/components/scene/SceneLevel";
import { isRoundId, ROUND_IDS, type RoundId } from "@/lib/scene/rounds";

const titles: Record<RoundId, string> = { taart: "Bonus: de taart", maandag: "Bonus: het maandagoverzicht" };

export function generateStaticParams() {
  return ROUND_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/bonus/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: isRoundId(id) ? titles[id] : "Bonus" };
}

export default function BonusPage({ params }: PageProps<"/bonus/[id]">) {
  // The id belongs to one URL, so it is read inside Suspense: navigation to this route stays instant.
  return (
    <Suspense fallback={<main className="min-h-dvh" />}>
      <Level params={params} />
    </Suspense>
  );
}

async function Level({ params }: { params: PageProps<"/bonus/[id]">["params"] }) {
  const { id } = await params;
  if (!isRoundId(id)) notFound();
  return <SceneLevel key={id} roundId={id} />;
}
