"use client";

import { ArrowRight, LoaderCircle, Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import { gamePage, practiceGrade } from "@/lib/kid-links";
import { PUZZLE_GRADES } from "@/lib/practice-types";
import type { GameRun, GameSuggestionData } from "@/lib/game-types";
import { useAccountSession } from "./account-session";
import { FormError } from "./account-ui";
import { loadPractice } from "./keep-practicing";
import { useNextGame } from "./next-game";
import { useStartPuzzles } from "./practice/start";

type GameSuggestionProps = {
  uploadId: string;
  // What is already known when the page opens, so the card is there from the first moment.
  initial?: GameSuggestionData | null;
  // Half or more of the page's questions could not be read for sure.
  hardToRead?: boolean;
};

/** A page that matched no skill has no lesson and no game of its own. There is still something to do. */
function PlayAnyway({ hardToRead }: { hardToRead: boolean }) {
  const { session } = useAccountSession();
  const grade = session?.activeKid?.grade ?? "";
  const { play, finding, message } = useNextGame();
  const [hasNext, setHasNext] = useState(false);
  const puzzles = PUZZLE_GRADES.includes(grade);
  useEffect(() => {
    const request = new AbortController();
    void loadPractice(request.signal)
      .then((found) => { if (!request.signal.aborted) setHasNext(found.next === true); })
      .catch(() => undefined);
    return () => request.abort();
  }, []);
  if (!hasNext && !puzzles) return null;
  return (
    <section className="game-suggestion" aria-label="Something to play">
      <span className="game-suggestion-art" aria-hidden="true">🎮</span>
      <div className="game-suggestion-copy">
        <h2>Want to play while you’re here?</h2>
        <p>{hardToRead ? "Some of your page was hard to read. A brighter photo may help." : "We read your page."}</p>
        {message ? <p role="status">{message}</p> : null}
        <div className="game-suggestion-actions game-suggestion-two">
          {hasNext && (
            <button className="button primary" disabled={finding} onClick={() => void play()}>
              {finding ? "Finding your game…" : "Play my next game"}
            </button>
          )}
          {puzzles && <Link className={`button ${hasNext ? "secondary" : "primary"}`} href={practiceGrade(grade)} prefetch={false}>10 puzzles</Link>}
        </div>
      </div>
    </section>
  );
}

function PuzzleSuggestion({ puzzles }: { puzzles: { topicId: string; topic: string } }) {
  const { start, busy, dialog } = useStartPuzzles();
  return (
    <section className="game-suggestion" aria-label="Puzzles for this skill">
      <span className="game-suggestion-art" aria-hidden="true">
        🧩
      </span>
      <div className="game-suggestion-copy">
        <h2>{puzzles.topic}</h2>
        <p>10 puzzles for this skill</p>
        {dialog}
        <div className="game-suggestion-actions">
          <button className="button primary" disabled={busy} onClick={() => void start({ kind: "topic", topicId: puzzles.topicId })}>
            {busy ? (
              <>
                <LoaderCircle className="spinner" size={20} aria-hidden="true" />
                Opening…
              </>
            ) : (
              <>
                Start
                <ArrowRight size={24} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

function GameSuggestionContent({ uploadId, initial, hardToRead = false }: GameSuggestionProps) {
  const [suggestion, setSuggestion] = useState<GameSuggestionData | null>(initial ?? null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const startKey = useRef<string | null>(null);
  const requested = useRef(false);
  const router = useRouter();

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let polls = 0;
    let waits = 0;
    async function load() {
      try {
        let result = await api<GameSuggestionData>(
          `/api/games/kid/suggestion?uploadId=${encodeURIComponent(uploadId)}`,
          { signal: request.signal },
        );
        if (request.signal.aborted) return;
        if (result.canRequest && !requested.current) {
          // Ask once for a game to be invented. Nobody waits on it: it is built
          // in the background and a grown-up checks it before it appears.
          requested.current = true;
          const queued = await api<{ queued: boolean; state: string }>(
            "/api/games/kid/request",
            { method: "POST", body: { uploadId }, signal: request.signal },
          );
          // A game on an earlier skill can be ready first. It stays, and this one is written while they play it.
          if (queued.state === "building" && result.state !== "ready")
            result = { ...result, state: "building", canRequest: false };
        }
        if (request.signal.aborted) return;
        setSuggestion(result);
        if (result.reason === "analysis_pending" && polls++ < 60)
          timeout = setTimeout(() => void load(), 3000);
        // A game being built or waiting for a grown-up can become ready while the page is open.
        // Look again now and then, so the card changes by itself: often while one is being
        // written (a few minutes), less often while one waits for a person.
        else if ((result.state === "building" || result.state === "in_review") && waits++ < 240)
          timeout = setTimeout(() => void load(), result.state === "building" ? 5000 : 15000);
      } catch {
        // The game card is an extra. If it cannot load, the page works without it.
        if (!request.signal.aborted) setSuggestion(null);
      }
    }
    void load();
    return () => {
      request.abort();
      clearTimeout(timeout);
      controller.current = null;
    };
  }, [uploadId]);

  async function play() {
    const signal = controller.current?.signal;
    if (!signal || signal.aborted || busy || !suggestion) return;
    if (suggestion.runId) {
      router.push(gamePage(suggestion.runId, uploadId));
      return;
    }
    setBusy(true);
    setError(null);
    startKey.current ??= crypto.randomUUID();
    try {
      const run = await api<GameRun>("/api/games/kid/start", {
        method: "POST",
        body: { uploadId, idempotencyKey: startKey.current },
        signal,
      });
      if (!signal.aborted) router.push(gamePage(run.id, uploadId));
    } catch (caught) {
      if (!signal.aborted) setError(errorMessage(caught));
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }

  if (!suggestion?.enabled) return null;
  if (suggestion.state === "ready" && suggestion.game)
    return (
      <section className="game-suggestion" aria-label="A game for this skill">
        <span className="game-suggestion-art" aria-hidden="true">
          {suggestion.game.emoji}
        </span>
        <div className="game-suggestion-copy">
          <h2>{suggestion.game.title}</h2>
          <p>{suggestion.game.premise}</p>
          {suggestion.targetSkill && <p className="game-suggestion-topic">You practice: {suggestion.targetSkill.name}</p>}
          <FormError message={error} />
          <div className="game-suggestion-actions">
            <button className="button primary" disabled={busy} onClick={() => void play()}>
              {busy ? (
                <>
                  <LoaderCircle className="spinner" size={20} aria-hidden="true" />
                  Opening…
                </>
              ) : (
                <>
                  <Play size={18} aria-hidden="true" fill="currentColor" />
                  {suggestion.runId ? "Keep playing" : "Play"}
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    );
  if (suggestion.state === "building" || suggestion.state === "in_review")
    return (
      <section className="game-suggestion game-suggestion-soon" aria-label="A game is on the way">
        <span className="game-suggestion-art" aria-hidden="true">
          🛠️
        </span>
        <div className="game-suggestion-copy">
          {suggestion.state === "building" ? (
            <>
              <h2>
                {suggestion.forHomework
                  ? "Sidekick is making a game from your work."
                  : "Sidekick is inventing a game for this skill."}
              </h2>
              <p>
                {suggestion.approval === false
                  ? "It takes a few minutes. It will show up here when it is ready."
                  : "It takes a few minutes. A grown-up on the Sidekick team plays every new game first. It will show up here when it is ready."}
              </p>
            </>
          ) : (
            <>
              <h2>A new game is waiting for a grown-up to try it.</h2>
              <p>
                A grown-up on the Sidekick team plays every new game first. It will
                show up here when it is ready.
              </p>
            </>
          )}
        </div>
      </section>
    );
  if (suggestion.reason === "no_supported_skill") return <PlayAnyway hardToRead={hardToRead} />;
  // No game now or on its way: puzzles on the same skill are the next thing to do.
  return suggestion.puzzles ? <PuzzleSuggestion puzzles={suggestion.puzzles} /> : null;
}

export function GameSuggestion({ uploadId, initial, hardToRead }: GameSuggestionProps) {
  const { session } = useAccountSession();
  if (session?.mode !== "kid") return null;
  return (
    <GameSuggestionContent
      key={`${session.activeKidProfileId}:${uploadId}`}
      uploadId={uploadId}
      initial={initial}
      hardToRead={hardToRead}
    />
  );
}
