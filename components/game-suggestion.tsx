"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import type { GameCard, GameRun, GameSkill, GameSuggestionData } from "@/lib/game-types";
import { useAccountSession } from "./account-session";
import { FormError } from "./account-ui";

export type GameSuggestionState = GameSuggestionData["state"] | null;

type GameSuggestionProps = {
  uploadId: string;
  onStateChange?: (state: GameSuggestionState) => void;
};

export function PlayableGameCard({
  label,
  eyebrow,
  game,
  skill,
  busy,
  error,
  resume,
  onPlay,
  className = "",
}: {
  label: string;
  eyebrow: string;
  game: GameCard;
  skill: GameSkill | null;
  busy: boolean;
  error: string | null;
  resume: boolean;
  onPlay: () => void;
  className?: string;
}) {
  return (
    <section className={`game-suggestion ${className}`.trim()} aria-label={label}>
      <span className="game-suggestion-art" aria-hidden="true">{game.emoji}</span>
      <div className="game-suggestion-copy">
        <p className="account-eyebrow">{eyebrow}</p>
        <h2>{game.title}</h2>
        <p>{game.premise}</p>
        <FormError message={error} />
        <div className="game-suggestion-actions">
          <button className="button primary" disabled={busy} onClick={onPlay}>
            {busy ? (
              <><LoaderCircle className="spinner" size={20} aria-hidden="true" />Opening…</>
            ) : (
              <>{resume ? "Keep playing" : "Play"}<ArrowRight size={24} aria-hidden="true" /></>
            )}
          </button>
          {skill ? <span className="game-suggestion-skill">{skill.name}</span> : null}
        </div>
      </div>
    </section>
  );
}

function GameSuggestionContent({ uploadId, onStateChange }: GameSuggestionProps) {
  const [suggestion, setSuggestion] = useState<GameSuggestionData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [paused, setPaused] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const startKey = useRef<string | null>(null);
  const requested = useRef(false);
  const stateChangeCallback = useRef(onStateChange);
  const router = useRouter();

  // The greeting follows the card, without changing its polling or starting a
  // new request when the caller renders a different callback.
  const cardState = suggestion?.enabled
    ? suggestion.reason === "analysis_pending"
      ? "building"
      : suggestion.state === "ready" && !suggestion.game
        ? null
        : suggestion.state
    : null;
  useEffect(() => {
    stateChangeCallback.current = onStateChange;
  }, [onStateChange]);
  useEffect(() => {
    onStateChange?.(cardState);
  }, [cardState, onStateChange]);
  useEffect(() => () => stateChangeCallback.current?.(null), []);

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let polls = 0;
    let waits = 0;
    let failures = 0;
    setLoadError(null);
    setPaused(false);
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
          if (queued.state === "building")
            result = { ...result, state: "building", reason: null, canRequest: false };
          else if (queued.state === "ready" || queued.state === "in_review")
            // Another request or worker may finish between the suggestion and
            // build request. Read the actual card instead of keeping stale none.
            result = await api<GameSuggestionData>(
              `/api/games/kid/suggestion?uploadId=${encodeURIComponent(uploadId)}`,
              { signal: request.signal },
            );
        }
        if (request.signal.aborted) return;
        failures = 0;
        setLoadError(null);
        setSuggestion(result);
        if (result.reason === "analysis_pending" && polls++ < 200)
          timeout = setTimeout(() => void load(), 3000);
        // A game being built or waiting for a grown-up can become ready while the page is open.
        // Look again now and then, so the card changes by itself: often while one is being
        // written (a few minutes), less often while one waits for a person.
        else if ((result.state === "building" || result.state === "in_review") && waits++ < 240)
          timeout = setTimeout(() => void load(), result.state === "building" ? 5000 : 15000);
        else if (result.reason === "analysis_pending" || result.state === "building" || result.state === "in_review")
          setPaused(true);
      } catch {
        if (request.signal.aborted) return;
        // An interrupted request must not permanently hide a game or strand a
        // build request. Server-side build deduplication makes a retry safe.
        requested.current = false;
        setLoadError("Sidekick couldn’t check your game just now. Please try again.");
        if (failures++ < 4)
          timeout = setTimeout(() => void load(), Math.min(2000 * 2 ** (failures - 1), 15000));
      }
    }
    void load();
    return () => {
      request.abort();
      clearTimeout(timeout);
      controller.current = null;
    };
  }, [uploadId, retry]);

  async function play() {
    const signal = controller.current?.signal;
    if (!signal || signal.aborted || busy || !suggestion) return;
    if (suggestion.runId) {
      router.push(`/kid/games/${encodeURIComponent(suggestion.runId)}`);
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
      if (!signal.aborted) router.push(`/kid/games/${encodeURIComponent(run.id)}`);
    } catch (caught) {
      if (!signal.aborted) setError(errorMessage(caught));
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }

  if (!suggestion && loadError)
    return (
      <section className="game-suggestion game-suggestion-soon" aria-label="Check your game">
        <span className="game-suggestion-art" aria-hidden="true">🧩</span>
        <div className="game-suggestion-copy">
          <p className="account-eyebrow">YOUR GAME</p>
          <h2>Let’s check again.</h2>
          <FormError message={loadError} />
          <button className="text-button" onClick={() => setRetry((value) => value + 1)}>Try again</button>
        </div>
      </section>
    );
  if (!suggestion?.enabled) return null;
  if (suggestion.state === "ready" && suggestion.game)
    return (
      <PlayableGameCard
        label="A game for this skill"
        eyebrow={suggestion.forHomework ? "A GAME MADE FROM YOUR WORK" : "A GAME FOR THIS SKILL"}
        game={suggestion.game}
        skill={suggestion.targetSkill}
        busy={busy}
        error={error ?? loadError}
        resume={!!suggestion.runId}
        onPlay={() => void play()}
      />
    );
  if (suggestion.reason === "analysis_pending" || suggestion.state === "building" || suggestion.state === "in_review")
    return (
      <section className="game-suggestion game-suggestion-soon" aria-label="A game is on the way">
        <span className="game-suggestion-art" aria-hidden="true">
          🛠️
        </span>
        <div className="game-suggestion-copy">
          <p className="account-eyebrow">A NEW GAME IS ON THE WAY</p>
          {suggestion.reason === "analysis_pending" ? (
            <>
              <h2>Sidekick is finding the skills on your page.</h2>
              <p>Your own game will follow. You can play Froggy’s Bridge while Sidekick works.</p>
            </>
          ) : suggestion.state === "building" ? (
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
          {suggestion.targetSkill ? (
            <p className="game-suggestion-skill">{suggestion.targetSkill.name}</p>
          ) : null}
          <FormError message={loadError} />
          {(loadError || paused) && (
            <button className="text-button" onClick={() => setRetry((value) => value + 1)}>Check again</button>
          )}
        </div>
      </section>
    );
  // A game was tried for this skill and did not pass its checks. Say so instead of showing nothing.
  if (suggestion.reason === "build_failed")
    return (
      <section className="game-suggestion game-suggestion-soon" aria-label="No game this time">
        <span className="game-suggestion-art" aria-hidden="true">
          🧩
        </span>
        <div className="game-suggestion-copy">
          <p className="account-eyebrow">NO GAME THIS TIME</p>
          <h2>Sidekick tried to invent a game, and it was not good enough to show.</h2>
          <p>Upload more work to try again.</p>
          {suggestion.targetSkill ? (
            <p className="game-suggestion-skill">{suggestion.targetSkill.name}</p>
          ) : null}
        </div>
      </section>
    );
  if (suggestion.state === "none")
    return (
      <section className="game-suggestion game-suggestion-soon" aria-label="A game from your page">
        <span className="game-suggestion-art" aria-hidden="true">🧩</span>
        <div className="game-suggestion-copy">
          <p className="account-eyebrow">YOUR PAGE GAME</p>
          <h2>
            {suggestion.reason === "no_supported_skill"
              ? "We couldn’t find a skill for a new game."
              : suggestion.reason === "analysis_failed"
                ? "Sidekick couldn’t finish checking this page."
                : "A new game isn’t available for this page just now."}
          </h2>
          <p>You can still explore what we read below.</p>
          <FormError message={loadError} />
          {loadError && (
            <button className="text-button" onClick={() => setRetry((value) => value + 1)}>Check again</button>
          )}
        </div>
      </section>
    );
  return null;
}

export function GameSuggestion({ uploadId, onStateChange }: GameSuggestionProps) {
  const { session } = useAccountSession();
  const isKid = session?.mode === "kid";
  useEffect(() => {
    if (!isKid) onStateChange?.(null);
  }, [isKid, onStateChange]);
  if (!isKid) return null;
  return (
    <GameSuggestionContent
      key={`${session.activeKidProfileId}:${uploadId}`}
      uploadId={uploadId}
      onStateChange={onStateChange}
    />
  );
}
