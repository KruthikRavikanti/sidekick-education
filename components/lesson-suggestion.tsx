"use client";

import { LoaderCircle, Moon, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/account-api";
import { PRACTICE } from "@/lib/kid-links";
import type { LessonSuggestionData } from "@/lib/lesson-types";
import { useAccountSession } from "./account-session";
import { soundOn } from "./practice/sound";

type LessonSuggestionProps = {
  uploadId: string;
  // What is already known when the page opens, so the card is there from the first moment.
  initial?: LessonSuggestionData | null;
};

/**
 * The lesson card on a child's results page. A lesson is made from one problem on
 * the page that was just read, in the background. A page can get none (nothing
 * needed teaching, or no lesson passed its checks), and then this shows nothing:
 * a lesson that could not be made is never the child's trouble. Only when today's
 * lessons are used up does it say so, with something else to do.
 */
function LessonSuggestionContent({ uploadId, initial }: LessonSuggestionProps) {
  const [suggestion, setSuggestion] = useState<LessonSuggestionData | null>(initial ?? null);
  const requested = useRef(false);

  useEffect(() => {
    const request = new AbortController();
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let polls = 0;
    let waits = 0;
    async function load() {
      try {
        let result = await api<LessonSuggestionData>(
          `/api/lessons/kid/suggestion?uploadId=${encodeURIComponent(uploadId)}`,
          { signal: request.signal },
        );
        if (request.signal.aborted) return;
        if (result.canRequest && !requested.current) {
          // Ask once. Nobody waits on it: the lesson is built and checked in the background.
          requested.current = true;
          const queued = await api<{ queued: boolean; state: string; reason?: LessonSuggestionData["reason"] }>(
            "/api/lessons/kid/request",
            { method: "POST", body: { uploadId }, signal: request.signal },
          );
          result = {
            ...result,
            state: queued.state === "building" ? "building" : result.state,
            reason: queued.reason ?? result.reason,
            canRequest: false,
          };
        }
        if (request.signal.aborted) return;
        setSuggestion(result);
        if (result.reason === "analysis_pending" && polls++ < 60)
          timeout = setTimeout(() => void load(), 3000);
        // A lesson takes a minute or two to write, check and voice. Look again until it is here or it is not coming.
        else if (result.state === "building" && waits++ < 90)
          timeout = setTimeout(() => void load(), 4000);
      } catch {
        // The lesson card is an extra. If it cannot load, the page works without it.
        if (!request.signal.aborted) setSuggestion(null);
      }
    }
    void load();
    return () => {
      request.abort();
      clearTimeout(timeout);
    };
  }, [uploadId]);

  if (!suggestion?.enabled) return null;
  if (suggestion.state === "ready" && suggestion.lesson)
    return (
      <section className="lesson-suggestion" aria-label="A short lesson from your page">
        <span className="lesson-suggestion-art" aria-hidden="true">
          <Play size={84} strokeWidth={2.4} fill="currentColor" />
        </span>
        <div className="lesson-suggestion-copy">
          <p className="account-eyebrow">LEARN IT · FROM YOUR PAGE</p>
          <h2>{suggestion.lesson.title}</h2>
          <p>
            About {suggestion.lesson.minutes}{" "}
            {suggestion.lesson.minutes === 1 ? "minute" : "minutes"}.
            {/* Not said to a child who turned the sound off: the words show then. */}
            {soundOn() ? " Turn your sound on." : null}
          </p>
          <div className="lesson-suggestion-actions">
            <Link
              className="button primary"
              href={`/kid/lessons/${encodeURIComponent(suggestion.lesson.id)}`}
            >
              Watch
              <Play size={22} aria-hidden="true" fill="currentColor" />
            </Link>
            {suggestion.lesson.skill ? (
              <span className="lesson-suggestion-skill">{suggestion.lesson.skill}</span>
            ) : null}
          </div>
        </div>
      </section>
    );
  if (suggestion.state === "building")
    return (
      <section
        className="lesson-suggestion lesson-suggestion-soon"
        aria-label="Looking for a short lesson"
        role="status"
      >
        <span className="lesson-suggestion-art" aria-hidden="true">
          <LoaderCircle className="spinner" size={72} />
        </span>
        <div className="lesson-suggestion-copy">
          <p className="account-eyebrow">LEARN IT · FROM YOUR PAGE</p>
          <h2>Looking at your page</h2>
          <p>If one problem needs a closer look, a short lesson shows up here.</p>
        </div>
      </section>
    );
  // Today's lessons are used up, and this page's is kept: the server makes it when the next day starts.
  if (suggestion.reason === "daily_limit")
    return (
      <section className="lesson-suggestion lesson-suggestion-soon" aria-label="Your next lesson">
        <span className="lesson-suggestion-art" aria-hidden="true">
          <Moon size={64} strokeWidth={2.2} />
        </span>
        <div className="lesson-suggestion-copy">
          <h2>Your next lesson will be ready tomorrow.</h2>
          <p>Want to do some puzzles now?</p>
          <div className="lesson-suggestion-actions">
            <Link className="button primary" href={PRACTICE} prefetch={false}>
              Pick puzzles
            </Link>
          </div>
        </div>
      </section>
    );
  return null;
}

export function LessonSuggestion({ uploadId, initial }: LessonSuggestionProps) {
  const { session } = useAccountSession();
  // Only a child's own session can ask about their page.
  if (session?.mode !== "kid") return null;
  return (
    <LessonSuggestionContent
      key={`${session.activeKidProfileId}:${uploadId}`}
      uploadId={uploadId}
      initial={initial}
    />
  );
}
