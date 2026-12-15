import { ParentDashboard, type View } from "@/components/parent-dashboard";
import { requireAccount } from "@/lib/server-account";

const VIEWS: View[] = ["map", "work", "games", "lessons", "family"];

export default async function ParentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAccount("parent");
  // ?view= and ?child= open the portal on one tab and one child, such as the lessons tab after watching a lesson.
  const { view, child } = await searchParams;
  return (
    <ParentDashboard
      initialView={VIEWS.find((item) => item === view)}
      initialChild={typeof child === "string" ? child : undefined}
    />
  );
}
