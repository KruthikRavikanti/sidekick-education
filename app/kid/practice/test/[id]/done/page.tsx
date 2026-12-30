import type { Metadata } from "next";
import { PracticeResultsPage } from "@/components/practice/results";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "How it went" };

export default async function PracticeDonePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccount("kid");
  return <PracticeResultsPage testId={(await params).id} />;
}
