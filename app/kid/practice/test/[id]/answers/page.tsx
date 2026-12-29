import { PracticeAnswersPage } from "@/components/practice/results";
import { requireAccount } from "@/lib/server-account";

export default async function MyAnswersPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccount("kid");
  return <PracticeAnswersPage testId={(await params).id} />;
}
