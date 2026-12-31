"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import type { ParentLessonView } from "@/lib/lesson-types";
import { parentLessons } from "@/lib/parent-links";
import { RequireMode } from "./account-session";
import { AccountShell, FormError } from "./account-ui";
import { GameFrame } from "./game-frame";
import { useLessonSound } from "./lesson-sound";

function ParentLessonContent({ kidId, lessonId }: { kidId: string; lessonId: string }) {
  const [lesson, setLesson] = useState<ParentLessonView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stopped, setStopped] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useLessonSound(lesson?.frameVersion);
  const base = `/api/lessons/parent/${encodeURIComponent(kidId)}/${encodeURIComponent(lessonId)}`;
  useEffect(() => {
    const request = new AbortController();
    api<ParentLessonView>(base, { signal: request.signal })
      .then((next) => {
        if (!request.signal.aborted) setLesson(next);
      })
      .catch((caught) => {
        if (!request.signal.aborted) setError(errorMessage(caught));
      });
    return () => request.abort();
  }, [base]);
  const back = parentLessons(kidId);

  return (
    <AccountShell kind="parent" backHref={back}>
      <section className="lesson-player parent-lesson">
        {!lesson && !error ? (
          <div className="game-waiting" role="status">
            <LoaderCircle className="spinner" size={26} aria-hidden="true" />
            <p>Getting the lesson ready…</p>
          </div>
        ) : null}
        {lesson ? (
          <>
            <header className="parent-lesson-head">
              <p className="portal-eyebrow">{[lesson.problem, lesson.skill].filter(Boolean).join(" · ")}</p>
              <h1>{lesson.title}</h1>
              <p>This is the lesson as your child sees it. Watching it here is not counted as theirs.</p>
            </header>
            {stopped ? (
              <div className="game-stopped" role="status">
                <h2>This lesson stopped.</h2>
                <div className="game-stopped-actions">
                  <button
                    className="button primary"
                    onClick={() => {
                      setStopped(false);
                      setAttempt((value) => value + 1);
                    }}
                  >
                    Start again
                  </button>
                  <Link className="text-button" href={back}>
                    Back to lessons
                  </Link>
                </div>
              </div>
            ) : (
              <GameFrame
                key={attempt}
                src={`${base}/frame`}
                title={lesson.title}
                what="lesson"
                kit={lesson.frameVersion}
                onMessage={() => undefined}
                onStopped={() => setStopped(true)}
              />
            )}
          </>
        ) : null}
        <FormError message={error} />
        {error && !lesson ? (
          <Link className="text-button" href={back}>
            Back to lessons
          </Link>
        ) : null}
      </section>
    </AccountShell>
  );
}

export function ParentLesson({ kidId, lessonId }: { kidId: string; lessonId: string }) {
  return (
    <RequireMode mode="parent">
      <ParentLessonContent key={`${kidId}:${lessonId}`} kidId={kidId} lessonId={lessonId} />
    </RequireMode>
  );
}
