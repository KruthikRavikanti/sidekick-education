import { PracticeGradesPage } from "@/components/practice/pick";
import { requireAccount } from "@/lib/server-account";

export default async function PracticePage() {
  await requireAccount("kid");
  return <PracticeGradesPage />;
}
