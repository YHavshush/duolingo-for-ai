import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getLevel, levels } from "@/content/levels";
import { LessonPlayer } from "@/components/LessonPlayer";
import { curlyLevel } from "@/lib/text";

export function generateStaticParams() {
  return levels.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/les/[id]">): Promise<Metadata> {
  const level = getLevel((await params).id);
  return { title: level?.title ?? "Les" };
}

export default async function LessonPage({ params }: PageProps<"/les/[id]">) {
  const level = getLevel((await params).id);
  if (!level) notFound();
  // Editor notes stay on the server.
  return <LessonPlayer key={level.id} level={curlyLevel({ ...level, verify: [] })} />;
}
