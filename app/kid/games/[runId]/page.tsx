import type { Metadata } from "next";
import { GamePlayer } from "@/components/game-player";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Game" };

export default async function GamePage({
  params,
  searchParams,
}: {
  params: Promise<{ runId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAccount("kid");
  const { runId } = await params;
  // ?upload= names the page the child came from, so Back goes there even for a game played again.
  const { upload } = await searchParams;
  return <GamePlayer runId={runId} fromUpload={typeof upload === "string" ? upload : undefined} />;
}
