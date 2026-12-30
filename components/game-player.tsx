"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import { keepTrying } from "@/lib/keep-trying";
import { gamePage, uploadPage } from "@/lib/kid-links";
import type { GameRun } from "@/lib/game-types";
import { RequireMode } from "./account-session";
import { AccountShell, FormError } from "./account-ui";
import { GameFrame, type GameFrameMessage } from "./game-frame";
import { loadPractice, startGameForSkill } from "./keep-practicing";

type NextGame = { subskillId: string; title: string };

function GameContent({ runId, fromUpload }: { runId: string; fromUpload?: string }) {
  const [run, setRun] = useState<GameRun | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stopped, setStopped] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // Set when the child leaves the game's own last screen: what they can do next.
  const [next, setNext] = useState<{ other: NextGame | null } | null>(null);
  const [starting, setStarting] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const saved = useRef(false);
  const router = useRouter();

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    void api<GameRun>(`/api/games/kid/runs/${encodeURIComponent(runId)}`, {
      signal: request.signal,
    })
      .then((result) => {
        if (!request.signal.aborted) setRun(result);
      })
      .catch((caught) => {
        if (!request.signal.aborted) setError(errorMessage(caught));
      });
    return () => {
      request.abort();
      controller.current = null;
    };
  }, [runId]);

  async function onMessage(message: GameFrameMessage) {
    const signal = controller.current?.signal;
    if (!run || !signal || signal.aborted) return;
    if (message.type === "done") {
      // Offer the next step here. Which other game to suggest comes from the practice list;
      // if that cannot be read, playing one more and going home still work.
      let other: NextGame | null = null;
      try {
        const practice = await loadPractice(signal);
        const item = practice.items.find(
          (candidate) => candidate.targetSkill.id !== run.targetSkill.id,
        );
        if (item)
          other = { subskillId: item.targetSkill.id, title: item.game.title };
      } catch {
        other = null;
      }
      if (!signal.aborted) setNext({ other });
      return;
    }
    if (message.type !== "finish" || saved.current) return;
    saved.current = true;
    try {
      // The server checks the shape and keeps only the first result for a run.
      await keepTrying(
        () =>
          api<GameRun>(
            `/api/games/kid/runs/${encodeURIComponent(run.id)}/finish`,
            {
              method: "POST",
              body: { token: run.messageToken, result: message.result },
              signal,
            },
          ),
        signal,
      );
    } catch (caught) {
      saved.current = false;
      if (!signal.aborted) setError(errorMessage(caught));
    }
  }

  async function playNext(subskillId: string) {
    const signal = controller.current?.signal;
    if (starting || !signal || signal.aborted) return;
    setStarting(true);
    setError(null);
    try {
      const nextRun = await startGameForSkill(subskillId, signal);
      if (!signal.aborted)
        router.push(gamePage(nextRun, returnTo));
    } catch (caught) {
      if (signal.aborted) return;
      setError(errorMessage(caught));
      setStarting(false);
    }
  }

  // Back goes to the page the child opened this game from (what was read, its lesson and game), carried in the
  // address as ?upload=, so a game played again or the next game keeps it. Opened from home, back goes home.
  const returnTo = fromUpload ?? null;
  const myPage = uploadPage(returnTo);
  const back = myPage ?? "/kid";

  return (
    <AccountShell kind="kid" backHref={back}>
      <section className="game-player">
        {!run && !error ? (
          <div className="game-waiting" role="status">
            <LoaderCircle className="spinner" size={26} aria-hidden="true" />
            <p>Getting your game ready…</p>
          </div>
        ) : null}
        {run ? (
          <>
            <div className="game-title">
              <p className="account-eyebrow">
                {run.targetSkill.subject === "math"
                  ? "MATH"
                  : "READING & WORDS"}{" "}
                · A SIDEKICK GAME
              </p>
              <h1>{run.game.title}</h1>
              <p>{run.targetSkill.name}</p>
            </div>
            {next ? (
              <div className="game-next" role="status">
                <span aria-hidden="true">🎉</span>
                <h2>Nice playing! What next?</h2>
                <div className="game-next-actions">
                  <button
                    type="button"
                    className="button primary"
                    disabled={starting}
                    onClick={() => void playNext(run.targetSkill.id)}
                  >
                    Play one more
                  </button>
                  {next.other ? (
                    <button
                      type="button"
                      className="button secondary"
                      disabled={starting}
                      onClick={() => void playNext(next.other!.subskillId)}
                    >
                      Next game: {next.other.title}
                    </button>
                  ) : null}
                  <Link className="text-button" href={back}>
                    {myPage ? "Back to my page" : "Done for today"}
                  </Link>
                </div>
              </div>
            ) : stopped ? (
              <div className="game-stopped" role="status">
                <span aria-hidden="true">🧩</span>
                <h2>This game needs a little fix.</h2>
                <p>
                  You did nothing wrong. Try it again, or head back and pick
                  something else.
                </p>
                <div className="game-stopped-actions">
                  <button
                    className="button primary"
                    onClick={() => {
                      setStopped(null);
                      setAttempt((value) => value + 1);
                    }}
                  >
                    Start again
                  </button>
                  <Link className="text-button" href={back}>
                    {myPage ? "Back to my page" : "Back home"}
                  </Link>
                </div>
              </div>
            ) : (
              <GameFrame
                key={attempt}
                src={`/api/games/kid/runs/${encodeURIComponent(run.id)}/frame`}
                title={run.game.title}
                kit={run.kitVersion}
                token={run.messageToken}
                onMessage={(message) => void onMessage(message)}
                onStopped={(reason) => setStopped(reason)}
              />
            )}
          </>
        ) : null}
        <FormError message={error} />
        {error && !run ? (
          <Link className="text-button" href="/kid">
            Back home
          </Link>
        ) : null}
      </section>
    </AccountShell>
  );
}

export function GamePlayer({ runId, fromUpload }: { runId: string; fromUpload?: string }) {
  return (
    <RequireMode mode="kid">
      <GameContent key={runId} runId={runId} fromUpload={fromUpload} />
    </RequireMode>
  );
}
