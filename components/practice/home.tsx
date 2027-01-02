"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/account-api";
import { PRACTICE, practiceGrade, practiceTest } from "@/lib/kid-links";
import type { PracticeHome } from "@/lib/practice-types";
import { PieceFace, PieceShape } from "../puzzle-piece";
import { useStartPuzzles } from "./start";

const Arrow = () => <span className="kid-action-arrow" aria-hidden="true"><ArrowRight size={22} /></span>;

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
  const { start, busy, dialog } = useStartPuzzles();
  return home?.sent.map((item) => item.grade ? (
    <div key={item.id} className="px-sent-whole">
      {dialog}
      <button type="button" className="kid-action-card px-sent-card" disabled={busy} onClick={() => void start({ kind: "grade", grade: item.grade })}>
        <h2>Show what you know</h2>
        <p>{item.unit}</p>
        <p>Part {item.part} of {item.parts}, {item.left} {item.left === 1 ? "puzzle" : "puzzles"}{item.left < 10 ? " left" : ""}.</p>
        <Arrow />
      </button>
    </div>
  ) : (
    <Link key={item.id} className="kid-action-card px-sent-card" href={practiceTest(item.id)} prefetch={false}>
      <h2>{item.left < 10 ? "Keep going" : "10 puzzles for you"}</h2>
      <p>{item.unit}</p>
      {item.left < 10 ? <p>{item.left} {item.left === 1 ? "puzzle" : "puzzles"} left.</p> : null}
      <Arrow />
    </Link>
  ));
}

/** The practice piece. It fits into Upload work: beside it, or under it on a phone. */
export function PracticeCard({ home, young, narrow }: { home: PracticeHome | null; young: boolean; narrow: boolean }) {
  const { start, busy, dialog } = useStartPuzzles();
  const card = home?.card;
  if (!card) return null;
  const piece = (title: string, topic: string | null, line: string | null, go: React.ReactNode) => (
    <>
      <PieceShape shade="lime" edges={narrow ? [-1, 0, 0, 0] : [0, 0, 1, -1]} knob={narrow ? 50 : 62} />
      <span className="kid-action-title">
        <PieceFace who="lime" />
        <h2>{title}</h2>
      </span>
      <span className="kid-action-sheet">
        {topic ? <span className="kid-action-topic"><strong>{topic}</strong> <span>{line}</span></span> : (
          <span className="sample-pair" aria-hidden="true">
            <span><PieceShape edges={[0, 1, 0, 0]} knob={20} radius={9} />{young ? "2 + 3" : "12 ÷ 6"}</span>
            <span><PieceShape edges={[0, 0, 0, -1]} knob={20} radius={9} />{young ? "5" : "6 × ? = 12"}</span>
          </span>
        )}
        {typeof go === "string" ? <span className="kid-action-go">{go}</span> : go}
      </span>
    </>
  );
  if (card.kind === "again")
    return (
      <div className="px-again">
        {dialog}
        <button type="button" className="kid-action-card px-practice-card" disabled={busy} onClick={() => void start({ kind: "topic", topicId: card.topicId })}>
          {piece("Try again", card.topic, "10 puzzles", "Start")}
        </button>
        <Link className="px-quiet" href={PRACTICE} prefetch={false}>Pick something else</Link>
      </div>
    );
  if (card.kind === "checkup")
    return (
      <div className="px-again">
        {dialog}
        <button type="button" className="kid-action-card px-practice-card" disabled={busy} onClick={() => void start({ kind: "grade", grade: card.grade })}>
          {piece("Keep going", card.topic, `Part ${card.part} of ${card.parts}, 10 puzzles`, "Go")}
        </button>
        <Link className="px-quiet" href={PRACTICE} prefetch={false}>Pick something else</Link>
      </div>
    );
  const open = (
    <Link className="kid-action-card px-practice-card" href={card.kind === "resume" ? practiceTest(card.testId) : PRACTICE} prefetch={false}>
      {card.kind === "resume"
        ? piece("Keep going", card.topic, `${card.part ? `Part ${card.part} of ${card.parts}, ` : ""}${card.left} ${card.left === 1 ? "puzzle" : "puzzles"} left`, "Go")
        : piece("Practice", null, null, "Pick a topic")}
    </Link>
  );
  const offer = card.kind === "start" ? home.checkUp : null;
  if (!offer) return open;
  // Two ways in. The first one covers the whole piece, so a tap anywhere on it still opens the topics.
  return (
    <div className="kid-action-card px-practice-card px-two-ways">
      {piece("Practice", null, null, (
        <span className="px-ways">
          <Link className="kid-action-go px-way-all" href={practiceGrade(offer.grade)} prefetch={false}>Show what you know</Link>
          <Link className="kid-action-go px-way-topic" href={PRACTICE} prefetch={false} aria-label="Practice: Pick a topic">Pick a topic</Link>
        </span>
      ))}
    </div>
  );
}
