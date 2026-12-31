import type { Metadata } from "next";
import { ParentPinGate } from "@/components/parent-pin-gate";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Parent mode" };

export default async function UnlockPage() {
  await requireAccount();
  return <ParentPinGate />;
}
