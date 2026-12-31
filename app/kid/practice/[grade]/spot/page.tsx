import type { Metadata } from "next";
import { PracticeSpotPage } from "@/components/practice/pick";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Practice" };

export default async function FindMySpotPage({ params }: { params: Promise<{ grade: string }> }) {
  await requireAccount("kid");
  return <PracticeSpotPage grade={(await params).grade} />;
}
