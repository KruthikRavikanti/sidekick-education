import { PracticeResultsPage } from "@/components/practice/results";
import { requireAccount } from "@/lib/server-account";

export default async function PracticeDonePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccount("kid");
  return <PracticeResultsPage testId={(await params).id} />;
}
