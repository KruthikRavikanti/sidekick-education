import type { Metadata } from "next";
import { LessonPlayer } from "@/components/lesson-player";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Lesson" };

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAccount("kid");
  const { lessonId } = await params;
  const { from } = await searchParams;
  // Opened from the home screen, Back goes home; otherwise to the page the lesson was made from.
  return <LessonPlayer lessonId={lessonId} fromHome={from === "home"} />;
}
