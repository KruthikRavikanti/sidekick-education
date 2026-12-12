import { LessonPlayer } from "@/components/lesson-player";
import { requireAccount } from "@/lib/server-account";

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  await requireAccount("kid");
  const { lessonId } = await params;
  return <LessonPlayer lessonId={lessonId} />;
}
