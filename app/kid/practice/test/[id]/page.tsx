import type { Metadata } from "next";
import { PracticeActivity } from "@/components/practice/activity";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Practice" };

export default async function PuzzlePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccount("kid");
  return <PracticeActivity testId={(await params).id} />;
}
