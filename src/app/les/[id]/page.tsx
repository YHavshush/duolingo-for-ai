import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getLevel, levels } from "@/content/legacy";
import { LessonPlayer } from "@/components/LessonPlayer";

export function generateStaticParams() {
  return levels.filter((l) => l.steps.length > 0).map((l) => ({ id: String(l.id) }));
}

export async function generateMetadata({ params }: PageProps<"/les/[id]">): Promise<Metadata> {
  const level = getLevel(Number((await params).id));
  return { title: level?.title ?? "Les" };
}

export default async function LessonPage({ params }: PageProps<"/les/[id]">) {
  const level = getLevel(Number((await params).id));
  if (!level || level.steps.length === 0) notFound();
  return <LessonPlayer level={level} />;
}
