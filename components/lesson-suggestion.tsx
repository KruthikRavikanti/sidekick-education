"use client";

import { LoaderCircle, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/account-api";
import type { LessonSuggestionData } from "@/lib/lesson-types";
import { useAccountSession } from "./account-session";

type LessonSuggestionProps = {
  uploadId: string;
  // What is already known when the page opens, so the card is there from the first moment.
  initial?: LessonSuggestionData | null;
};

/**
 * The lesson card on a child's results page. A lesson is made from one problem on
 * the page that was just read, in the background. Most pages get none (nothing
 * needed teaching, or no lesson passed its checks), and then this shows nothing.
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
          const queued = await api<{ queued: boolean; state: string }>(
            "/api/lessons/kid/request",
            { method: "POST", body: { uploadId }, signal: request.signal },
          );
          result = {
            ...result,
            state: queued.state === "building" ? "building" : result.state,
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
            {suggestion.lesson.minutes === 1 ? "minute" : "minutes"}. Turn your sound on.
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
