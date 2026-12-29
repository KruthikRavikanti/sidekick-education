"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Puzzle } from "lucide-react";
import { api } from "@/lib/account-api";
import { PRACTICE, practiceTest } from "@/lib/kid-links";
import type { PracticeHome } from "@/lib/practice-types";
import { useStartPuzzles } from "./start";

const Arrow = () => <span className="kid-action-arrow" aria-hidden="true">↗</span>;

/** What to do with puzzles, on the child's home. Without it the page still works, so a failed load shows nothing. */
export function usePracticeHome() {
  const [home, setHome] = useState<PracticeHome | null>(null);
  useEffect(() => {
    const request = new AbortController();
    void api<PracticeHome>("/api/practice/kid/home", { signal: request.signal })
      .then((next) => {
        if (!request.signal.aborted) setHome(next);
      })
      .catch(() => undefined);
    return () => request.abort();
  }, []);
  return home;
}

/** A card for each set a parent sent, newest first, above Upload work. */
export function SentPuzzles({ home }: { home: PracticeHome | null }) {
  return home?.sent.map((item) => (
    <Link key={item.id} className="kid-action-card px-sent-card" href={practiceTest(item.id)} prefetch={false}>
      <h2>{item.left < 10 ? "Keep going" : "10 puzzles for you"}</h2>
      <p>{item.unit}</p>
      {item.left < 10 ? <p>{item.left} {item.left === 1 ? "puzzle" : "puzzles"} left.</p> : null}
      <Arrow />
    </Link>
  ));
}

/** The practice card, right under Upload work. */
export function PracticeCard({ home }: { home: PracticeHome | null }) {
  const { start, busy, dialog } = useStartPuzzles();
  const card = home?.card;
  if (!card) return null;
  const icon = <span className="kid-action-icon"><Puzzle size={29} aria-hidden="true" /></span>;
  if (card.kind === "again")
    return (
      <div className="px-again">
        {dialog}
        <button type="button" className="kid-action-card px-practice-card" disabled={busy} onClick={() => void start({ kind: "topic", topicId: card.topicId })}>
          {icon}
          <h2>Try {card.topic} again</h2>
          <p>10 new puzzles.</p>
          <Arrow />
        </button>
        <Link className="px-quiet" href={PRACTICE} prefetch={false}>Pick something else</Link>
      </div>
    );
  return (
    <Link className="kid-action-card px-practice-card" href={card.kind === "resume" ? practiceTest(card.testId) : PRACTICE} prefetch={false}>
      {icon}
      <h2>{card.kind === "resume" ? `Keep going: ${card.topic}` : "Let’s practice from our question bank"}</h2>
      <p>{card.kind === "resume" ? `${card.left} ${card.left === 1 ? "puzzle" : "puzzles"} left.` : "Pick a grade and a topic. 10 quick puzzles."}</p>
      <Arrow />
    </Link>
  );
}
