"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import type { KidProfile } from "@/lib/account-types";
import type { GameHistoryItem } from "@/lib/game-types";
import { useAccountSession } from "./account-session";
import { FormError } from "./account-ui";
import { ShowMore } from "./show-more";

function day(value: number) {
  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

export function outcome(item: GameHistoryItem) {
  if (item.status !== "completed" || !item.solo)
    return "Started, not finished yet";
  if (item.solo.firstTry) return "Got the last round on the first try";
  if (item.solo.solved)
    return `Got the last round after ${item.solo.attempts} ${item.solo.attempts === 1 ? "try" : "tries"}`;
  return "Tried the last round, not there yet";
}

export function ParentGameHistory({
  kidId,
  profile,
}: {
  kidId: string;
  // With the child's profile, the page opens with a banner for that child, like the other portal pages.
  profile?: KidProfile;
}) {
  const [runs, setRuns] = useState<GameHistoryItem[] | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { reconnecting } = useAccountSession();
  // The counts are of every game; the list holds the newest ones until more are asked for.
  const [totals, setTotals] = useState({ total: 0, finished: 0, firstTry: 0 });
  const [limit, setLimit] = useState(50);
  const [review, setReview] = useState<{
    reviewer: boolean;
    waiting?: number;
    playground?: boolean;
  } | null>(null);
  useEffect(() => {
    const request = new AbortController();
    void api<{ enabled: boolean; runs: GameHistoryItem[]; total: number; finished: number; firstTry: number }>(
      `/api/games/parent/${encodeURIComponent(kidId)}/history?limit=${limit}`,
      { signal: request.signal },
    )
      .then((result) => {
        if (request.signal.aborted) return;
        setRuns(result.runs);
        setTotals({ total: result.total, finished: result.finished, firstTry: result.firstTry });
        setEnabled(result.enabled);
      })
      .catch((caught) => {
        if (!request.signal.aborted) setError(errorMessage(caught));
      });
    void api<{ reviewer: boolean; waiting?: number; playground?: boolean }>(
      "/api/games/review/me",
      {
        signal: request.signal,
      },
    )
      .then((result) => {
        if (!request.signal.aborted) setReview(result);
      })
      .catch(() => undefined);
    return () => request.abort();
    // Without the list yet, look again once Sidekick is back.
  }, [kidId, limit, !runs && reconnecting]);

  if (!runs)
    return error ? <FormError message={error} /> : <p className="dashboard-loading" role="status">Gathering the little details…</p>;
  // Games can be switched off for a whole Sidekick. Say so plainly instead of leaving the tab empty.
  if (!enabled && runs.length === 0 && !review?.reviewer)
    return (
      <section className="dashboard-section game-history">
        <div className="section-heading">
          <div>
            <h2>Games played.</h2>
            <p>Games are switched off right now.</p>
          </div>
        </div>
      </section>
    );
  const { total, finished, firstTry } = totals;
  return (
    <>
      {profile && (
        <section className="portal-hero portal-hero-sun">
          <div>
            <p className="portal-eyebrow">
              {profile.firstName} ·{" "}
              {profile.grade === "K"
                ? "Kindergarten"
                : `Grade ${profile.grade}`}
            </p>
            <h1>{profile.firstName}’s games.</h1>
            <p>
              Games are practice. Finishing the last round on the first try,
              with no hints, counts toward a skill. A skill that needs support
              is back on track only after it is shown right on two different
              days, in games like these or in newer work.
            </p>
          </div>
          <dl className="portal-stats" aria-label="Games so far">
            <div className="portal-stat">
              <dt>{finished === 1 ? "game finished" : "games finished"}</dt>
              <dd>{finished}</dd>
            </div>
            <div className="portal-stat">
              <dt>last round on the first try</dt>
              <dd>{firstTry}</dd>
            </div>
          </dl>
        </section>
      )}
      <section className="dashboard-section game-history">
        <div className="section-heading">
          <div>
            <h2>Games played.</h2>
            {!profile && (
              <p>
                Games are practice. Finishing the last round on the first try,
                with no hints, counts toward a skill. A skill that needs support
                is back on track only after it is shown right on two different
                days, in games like these or in newer work.
              </p>
            )}
          </div>
          {/* Temporary: the playground link shows only while SIDEKICK_GAMES_PLAYGROUND is on. */}
          {review?.reviewer && review.playground ? (
            <Link
              className="button secondary"
              href="/parent/playground"
              prefetch={false}
              style={{ marginLeft: "auto" }}
            >
              Game playground
            </Link>
          ) : null}
          {review?.reviewer ? (
            <Link
              className="button secondary"
              href="/parent/games"
              prefetch={false}
            >
              Review games{review.waiting ? ` (${review.waiting})` : ""}
            </Link>
          ) : null}
        </div>
        {runs.length === 0 ? (
          <p className="game-history-note">No games played yet.</p>
        ) : (
          <ul className="game-history-list">
            {runs.map((item) => (
              <li key={item.id}>
                <span className="game-history-emoji" aria-hidden="true">
                  {item.emoji}
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.targetSkill?.name}</span>
                  <span>
                    {outcome(item)}
                    {item.hints
                      ? ` · ${item.hints} ${item.hints === 1 ? "hint" : "hints"}`
                      : ""}
                    {item.solo?.mistakes.length
                      ? ` · tried: ${item.solo.mistakes.map((tag) => tag.replaceAll("_", " ")).join(", ")}`
                      : ""}
                  </span>
                </div>
                <time>{day(item.startedAt)}</time>
              </li>
            ))}
          </ul>
        )}
        <ShowMore shown={runs.length} total={total} what="games" onMore={() => setLimit(limit + 50)} />
      </section>
    </>
  );
}
