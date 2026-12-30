import type { Metadata } from "next";
import { ParentDashboard } from "@/components/parent-dashboard";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Your family" };

// ?view= and ?child= name the page and the child, ?test= an open practice test, ?skill= a skill on the map.
// The portal reads them itself, and keeps them up to date as the parent moves around.
export default async function ParentDashboardPage() {
  await requireAccount("parent");
  return <ParentDashboard />;
}
