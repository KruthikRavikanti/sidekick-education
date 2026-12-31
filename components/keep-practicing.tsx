"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import type { GamePractice, GameRun, NextGame } from "@/lib/game-types";
import { lessonPage } from "@/lib/kid-links";
import type { LessonPractice } from "@/lib/lesson-types";
import { FormError } from "./account-ui";

// Starts a game for a skill from the child's earlier uploads. No new upload is needed.
export async function startGameForSkill(
  subskillId: string,
  signal?: AbortSignal,
) {
  const run = await api<GameRun>("/api/games/kid/start", {
    method: "POST",
    body: { subskillId, idempotencyKey: crypto.randomUUID() },
    signal,
  });
  return run.id;
}

export async function loadPractice(signal?: AbortSignal) {
  return api<GamePractice>("/api/games/kid/practice", { signal });
}

export async function loadLessons(signal?: AbortSignal) {
  return api<LessonPractice>("/api/lessons/kid/practice", { signal });
}

export async function startNextGame(signal?: AbortSignal) {
  const run = await api<NextGame>("/api/games/kid/next", {
    method: "POST",
    body: { idempotencyKey: crypto.randomUUID() },
    signal,
  });
  return "ready" in run ? null : run.id;
}

type LessonItem = LessonPractice["items"][number];

// The row of games and lessons on the child's home screen. It says which game or lesson, never how a skill is going.
export function KeepPracticing({ onNext }: { onNext?: (ready: boolean) => void }) {
  const [practice, setPractice] = useState<GamePractice | null>(null);
  const [lessons, setLessons] = useState<LessonPractice | null>(null);
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const router = useRouter();

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    // The home screen works without this row, so a failed load just leaves that part out.
    void loadPractice(request.signal)
      .then((result) => {
        if (request.signal.aborted) return;
        setPractice(result);
        onNext?.(result.next !== false);
      })
      .catch(() => undefined);
    void loadLessons(request.signal)
      .then((result) => {
        if (!request.signal.aborted) setLessons(result);
      })
      .catch(() => undefined);
    return () => {
      request.abort();
      controller.current = null;
    };
  }, []);

  async function play(subskillId: string) {
    const signal = controller.current?.signal;
    if (starting || !signal || signal.aborted) return;
    setStarting(subskillId);
    setError(null);
    try {
      const runId = await startGameForSkill(subskillId, signal);
      if (!signal.aborted)
        router.push(`/kid/games/${encodeURIComponent(runId)}`);
    } catch (caught) {
      if (signal.aborted) return;
      setError(errorMessage(caught));
      setStarting(null);
    }
  }

  const games = practice?.enabled ? practice.items : [];
  const made = lessons?.enabled ? lessons.items : [];
  if (games.length === 0 && made.length === 0) return null;
  // A lesson not watched yet comes first, then the games, then lessons to watch again.
  const fresh = made.filter((lesson) => !lesson.watched);
  const again = made.filter((lesson) => lesson.watched);
  const lessonCard = (lesson: LessonItem) => (
    <li key={`lesson:${lesson.id}`}>
      <Link
        className="kid-practice-card"
        href={lessonPage(lesson.id, "home")}
        aria-disabled={starting !== null}
        onClick={(event) => {
          if (starting !== null) event.preventDefault();
        }}
      >
        <span className="kid-practice-emoji kid-practice-lesson" aria-hidden="true">
          <Play size={26} strokeWidth={2.4} fill="currentColor" />
        </span>
        <span className="kid-practice-words">
          <strong>{lesson.title}</strong>
          <span>
            {lesson.problem ? `${lesson.problem} · ` : ""}About {lesson.minutes}{" "}
            {lesson.minutes === 1 ? "minute" : "minutes"}
          </span>
        </span>
        <span className="kid-practice-go">{lesson.watched ? "Watch again" : "Watch"}</span>
      </Link>
    </li>
  );
  return (
    <section className="kid-practice" aria-labelledby="kid-practice-title">
      <div className="kid-practice-heading">
        <h2 id="kid-practice-title">Keep practicing</h2>
        <p>
          {made.length === 0
            ? "Games picked from your work. Jump right in."
            : games.length === 0
              ? "Lessons made from your work. Jump right in."
              : "Games and lessons from your work. Jump right in."}
        </p>
      </div>
      <ul className="kid-practice-list">
        {fresh.map(lessonCard)}
        {games.map((item) => (
          <li key={item.targetSkill.id}>
            <button
              type="button"
              className="kid-practice-card"
              disabled={starting !== null}
              onClick={() => void play(item.targetSkill.id)}
            >
              <span className="kid-practice-emoji" aria-hidden="true">
                {item.game.emoji}
              </span>
              <span className="kid-practice-words">
                <strong>{item.game.title}</strong>
                <span>{item.game.premise}</span>
              </span>
              <span className="kid-practice-go">
                {starting === item.targetSkill.id ? "Starting…" : "Play"}
              </span>
            </button>
          </li>
        ))}
        {again.map(lessonCard)}
      </ul>
      <FormError message={error} />
    </section>
  );
}
