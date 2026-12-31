import type { Metadata } from "next";
import { KidHomework } from "@/components/kid-pages";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Upload work" };

export default async function HomeworkPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAccount("kid");
  const { upload } = await searchParams;
  // ?upload= opens the page for one upload again: what was read, its lesson and its game.
  return <KidHomework uploadId={typeof upload === "string" ? upload : undefined} />;
}
