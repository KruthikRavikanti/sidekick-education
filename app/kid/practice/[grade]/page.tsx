import { PracticeTopicsPage } from "@/components/practice/pick";
import { requireAccount } from "@/lib/server-account";

export default async function PracticeGradePage({ params }: { params: Promise<{ grade: string }> }) {
  await requireAccount("kid");
  return <PracticeTopicsPage grade={(await params).grade} />;
}
