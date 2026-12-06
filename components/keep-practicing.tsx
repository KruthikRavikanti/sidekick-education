"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import type { GamePractice, GameRun, NextGame } from "@/lib/game-types";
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

export async function startNextGame(signal?: AbortSignal) {
  const run = await api<NextGame>("/api/games/kid/next", {
    method: "POST",
    body: { idempotencyKey: crypto.randomUUID() },
    signal,
  });
  return "ready" in run ? null : run.id;
}

// The row of games on the child's home screen. It says which game, never how a skill is going.
export function KeepPracticing() {
  const [practice, setPractice] = useState<GamePractice | null>(null);
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const router = useRouter();

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    // The home screen works without this row, so a failed load just leaves it out.
    void loadPractice(request.signal)
      .then((result) => {
        if (!request.signal.aborted) setPractice(result);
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

  if (!practice?.enabled || practice.items.length === 0) return null;
  return (
    <section className="kid-practice" aria-labelledby="kid-practice-title">
      <div className="kid-practice-heading">
        <h2 id="kid-practice-title">Keep practicing</h2>
        <p>Games picked from your work. Jump right in.</p>
      </div>
      <ul className="kid-practice-list">
        {practice.items.map((item) => (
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
      </ul>
      <FormError message={error} />
    </section>
  );
}
