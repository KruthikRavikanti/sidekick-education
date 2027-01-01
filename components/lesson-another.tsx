"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/account-api";
import type { AnotherAsk, AnotherWay, LessonView } from "@/lib/lesson-types";
import { GameFrame } from "./game-frame";
import { useLessonSound } from "./lesson-sound";

// How often the page looks whether it is ready, and when it stops waiting.
const LOOK_MS = 2_000;
const GIVE_UP_MS = 4 * 60_000;
// One friendly line at a time while it is being made, so the wait says something.
const WAITING = [
  "Thinking of another way to show it",
  "Drawing it for you",
  "Trying it out first",
  "Almost there",
];

/** The orange puzzle friend, the same one who teaches the lesson. */
function Friend() {
  return (
    <svg className="another-friend" viewBox="0 0 200 200" width="120" height="120" aria-hidden="true">
      <circle cx="100" cy="36" r="26" fill="#f79256" />
      <circle cx="178" cy="120" r="20" fill="#f79256" />
      <rect x="18" y="46" width="160" height="142" rx="46" fill="#f79256" />
      <path d="M56 106q14-24 28 0M116 106q14-24 28 0" fill="none" stroke="#054a29" strokeWidth="9" strokeLinecap="round" />
      <path d="M76 132q24 22 48 0" fill="none" stroke="#054a29" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

/**
 * One step of a lesson shown another way, laid over the lesson. The lesson stays
 * where it is underneath, so the child comes back to the very same step. Leaving
 * early is always possible, and it is never a miss.
 */
export function LessonAnother({
  lesson,
  ask,
  onBack,
}: {
  lesson: LessonView;
  ask: AnotherAsk;
  onBack: (how: "seen" | "left" | "none") => void;
}) {
  const [way, setWay] = useState<AnotherWay | null>(null);
  const [line, setLine] = useState(0);
  const back = useRef(onBack);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    back.current = onBack;
  });
  useLessonSound(way?.frameVersion, way?.messageToken ?? undefined);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    const turn = setInterval(() => setLine((value) => Math.min(value + 1, WAITING.length - 1)), 14_000);
    return () => clearInterval(turn);
  }, []);

  useEffect(() => {
    const request = new AbortController();
    const signal = request.signal;
    const base = `/api/lessons/kid/${encodeURIComponent(lesson.id)}/another`;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const began = Date.now();
    function take(next: AnotherWay) {
      if (signal.aborted) return;
      if (next.state === "none" || !next.id) return back.current("none");
      if (next.state === "ready") return setWay(next);
      if (Date.now() - began > GIVE_UP_MS) return back.current("none");
      timer = setTimeout(() => look(next.id as string), LOOK_MS);
    }
    function look(id: string) {
      api<AnotherWay>(`${base}/${encodeURIComponent(id)}`, { signal })
        .then(take)
        .catch(() => {
          // A dropped line is tried again until the wait runs out.
          if (signal.aborted) return;
          if (Date.now() - began > GIVE_UP_MS) back.current("none");
          else timer = setTimeout(() => look(id), LOOK_MS * 2);
        });
    }
    api<AnotherWay>(base, { method: "POST", body: { token: lesson.messageToken, ...ask }, signal })
      .then(take)
      .catch(() => {
        if (!signal.aborted) back.current("none");
      });
    return () => {
      request.abort();
      clearTimeout(timer);
    };
  }, [lesson.id, lesson.messageToken, ask]);

  return (
    <div className="lesson-another" role="region" aria-label="Another way to see it">
      {way?.state === "ready" && way.id ? (
        <>
          <GameFrame
            src={`/api/lessons/kid/${encodeURIComponent(lesson.id)}/another/${encodeURIComponent(way.id)}/frame`}
            title="Another way to see it"
            what="lesson"
            kit={way.frameVersion}
            token={way.messageToken ?? undefined}
            onMessage={(message) => {
              if (message.type === "next") onBack("seen");
            }}
            onStopped={() => onBack("none")}
          />
          <button type="button" className="text-button another-back" onClick={() => onBack("seen")}>
            Back to my step
          </button>
        </>
      ) : (
        <div className="another-wait">
          <Friend />
          <h2 ref={heading} tabIndex={-1} role="status">
            {WAITING[line]}…
          </h2>
          <p>It takes about a minute. Your step is right where you left it.</p>
          <button type="button" className="button secondary" onClick={() => onBack("left")}>
            Back to my step
          </button>
        </div>
      )}
    </div>
  );
}
