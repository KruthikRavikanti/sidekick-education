import type { Metadata } from "next";
import { KidHome } from "@/components/kid-pages";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "My page" };

export default async function KidPage() {
  await requireAccount("kid");
  return <KidHome />;
}
