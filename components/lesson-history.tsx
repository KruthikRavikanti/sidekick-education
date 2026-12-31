"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import type { KidProfile } from "@/lib/account-types";
import type { LessonHistoryItem, LessonsToday } from "@/lib/lesson-types";
import { parentLesson } from "@/lib/parent-links";
import { useAccountSession } from "./account-session";
import { FormError } from "./account-ui";
import { testDay } from "./practice/parent-tests";
import { ShowMore } from "./show-more";

function day(value: number) {
  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/** How the child watched a lesson, in a line for the parent. A watch is kept only when the child reaches the end. */
export function watchedLine(item: LessonHistoryItem) {
  if (!item.watched) return "Not watched to the end yet";
  // What really happened, with no blame: parts that were skipped, or help that was asked for, are not "every turn".
  if (!item.fromStart) return ["Did the last part", item.minutesWatched && `about ${item.minutesWatched} min`].filter(Boolean).join(" · ");
  const parts = [item.watched === 1 ? "Watched to the end" : `Watched to the end ${item.watched} times`];
  if (item.turns)
    parts.push(
      item.firstTry < item.turns
        ? `${item.firstTry} of ${item.turns} ${item.turns === 1 ? "turn" : "turns"} on the first try`
        : item.hints
          ? `with ${item.hints === 1 ? "a hint" : "a few hints"}`
          : "every turn on the first try",
    );
  if (item.alone) parts.push(item.alone.firstTry ? "then got a new one right alone" : "then worked a new one out alone");
  if (item.minutesWatched) parts.push(`about ${item.minutesWatched} min`);
  return parts.join(" · ");
}

/** How many new lessons are left today, in a line for the parent. */
export function todayLine(today: LessonsToday, name?: string) {
  const { limit, made, left, tomorrow } = today;
  if (left > 0) return `${left} of ${limit} new lessons left for your family today.`;
  const next = tomorrow && name ? `${name}’s next one will be ready tomorrow.` : "More tomorrow.";
  return made < limit ? `No new lessons left for today. ${next}` : `${made} of ${limit} lessons made for your family today. ${next}`;
}

export function ParentLessonHistory({
  kidId,
  profile,
  onTest,
}: {
  kidId: string;
  // Opens the practice test a lesson came from.
  onTest?: (id: string) => void;
  // With the child's profile, the page opens with a banner for that child, like the other portal pages.
  profile?: KidProfile;
}) {
  const [lessons, setLessons] = useState<LessonHistoryItem[] | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [today, setToday] = useState<LessonsToday | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { reconnecting } = useAccountSession();
  // The counts are of every lesson; the list holds the newest ones until more are asked for.
  const [totals, setTotals] = useState({ total: 0, watched: 0 });
  const [limit, setLimit] = useState(50);
  useEffect(() => {
    const request = new AbortController();
    void api<{ enabled: boolean; lessons: LessonHistoryItem[]; today?: LessonsToday | null; total: number; watched: number }>(
      `/api/lessons/parent/${encodeURIComponent(kidId)}/history?limit=${limit}`,
      { signal: request.signal },
    )
      .then((result) => {
        if (request.signal.aborted) return;
        setLessons(result.lessons);
        setTotals({ total: result.total, watched: result.watched });
        setEnabled(result.enabled);
        setToday(result.today ?? null);
      })
      .catch((caught) => {
        if (!request.signal.aborted) setError(errorMessage(caught));
      });
    return () => request.abort();
    // Without the list yet, look again once Sidekick is back.
  }, [kidId, limit, !lessons && reconnecting]);

  if (!lessons)
    return error ? <FormError message={error} /> : <p className="dashboard-loading" role="status">Gathering the little details…</p>;
  // Lessons can be switched off for a whole Sidekick. Say so plainly instead of leaving the tab empty.
  if (!enabled && lessons.length === 0)
    return (
      <section className="dashboard-section game-history lesson-history">
        <div className="section-heading">
          <div>
            <h2>Lessons.</h2>
            <p>Lessons are switched off right now.</p>
          </div>
        </div>
      </section>
    );
  const { total, watched } = totals;
  const name = profile?.firstName;
  const about =
    "Each lesson is made from a question on your child’s own page or a practice test. Watching one is practice: it never changes a skill by itself.";
  return (
    <>
      {profile && (
        <section className="portal-hero portal-hero-forest">
          <div>
            <p className="portal-eyebrow">
              {profile.firstName} · {profile.grade === "K" ? "Kindergarten" : `Grade ${profile.grade}`}
            </p>
            <h1>{name}’s lessons.</h1>
            <p>{about}</p>
          </div>
          <dl className="portal-stats" aria-label="Lessons so far">
            <div className="portal-stat">
              <dt>{total === 1 ? "lesson made" : "lessons made"}</dt>
              <dd>{total}</dd>
            </div>
            <div className="portal-stat portal-stat-track">
              <dt>watched to the end</dt>
              <dd>{watched}</dd>
            </div>
          </dl>
        </section>
      )}
      <section className="dashboard-section game-history lesson-history">
        <div className="section-heading">
          <div>
            <h2>Lessons made.</h2>
            {!profile && <p>{about}</p>}
            {today && <p>{todayLine(today, name)}</p>}
          </div>
        </div>
        {lessons.length === 0 ? (
          <p className="game-history-note">
            No lessons yet. A lesson is made after a page of work is uploaded or a practice test is finished.
          </p>
        ) : (
          <ul className="game-history-list lesson-history-list">
            {lessons.map((item) => (
              <li key={item.id}>
                <span className="lesson-history-mark" aria-hidden="true">
                  <Play size={18} fill="currentColor" />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>
                    {[item.problem, item.skill].filter(Boolean).join(" · ")}
                  </span>
                  {item.practiceTestId ? (
                    <span>
                      <button type="button" className="skill-test-link" onClick={() => onTest?.(item.practiceTestId!)}>
                        From a practice test{item.practicedAt ? `, ${testDay(item.practicedAt)}` : ""}
                      </button>
                    </span>
                  ) : item.fromRightAnswer ? (
                    <span>Built on a question {name ?? "they"} got right, taken one step further</span>
                  ) : item.fromUnanswered ? (
                    <span>Built on a question with no answer Sidekick could read, worked out from the start</span>
                  ) : null}
                  <span>{watchedLine(item)}</span>
                </div>
                <div className="lesson-history-side">
                  <time>{day(item.createdAt)}</time>
                  <Link
                    className="button secondary"
                    href={parentLesson(kidId, item.id)}
                    prefetch={false}
                    aria-label={`Watch ${item.title}`}
                  >
                    Watch
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
        <ShowMore shown={lessons.length} total={total} what="lessons" onMore={() => setLimit(limit + 50)} />
      </section>
    </>
  );
}
