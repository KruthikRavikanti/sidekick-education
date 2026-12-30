import type { Metadata } from "next";
import { PracticeGradesPage } from "@/components/practice/pick";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Practice" };

export default async function PracticePage() {
  await requireAccount("kid");
  return <PracticeGradesPage />;
}
