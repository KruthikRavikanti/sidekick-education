import type { Metadata } from "next";
import { ParentLesson } from "@/components/parent-lesson";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Lesson" };

export default async function ParentLessonPage({
  params,
}: {
  params: Promise<{ kidId: string; lessonId: string }>;
}) {
  await requireAccount("parent");
  const { kidId, lessonId } = await params;
  return <ParentLesson kidId={kidId} lessonId={lessonId} />;
}
