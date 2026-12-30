import type { Metadata } from "next";
import { GameReview } from "@/components/game-review";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Review games" };

export default async function GameReviewPage() {
  await requireAccount("parent");
  return <GameReview />;
}
