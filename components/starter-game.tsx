"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import type { GameRun, GameSuggestionData } from "@/lib/game-types";
import { useAccountSession } from "./account-session";
import { FormError } from "./account-ui";
import { PlayableGameCard } from "./game-suggestion";

function StarterGameContent({ uploadId }: { uploadId: string }) {
  const [suggestion, setSuggestion] = useState<GameSuggestionData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [playError, setPlayError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const startKey = useRef<string | null>(null);
  const opening = useRef(false);
  const router = useRouter();

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    setLoadError(null);
    async function load() {
      try {
        const next = await api<GameSuggestionData>(
          `/api/games/kid/starter?uploadId=${encodeURIComponent(uploadId)}`,
          { signal: request.signal },
        );
        if (!request.signal.aborted) {
          setSuggestion(next);
          setLoadError(null);
        }
      } catch {
        if (request.signal.aborted) return;
        setLoadError("Froggy couldn’t connect just now. Please try again.");
        if (failures++ < 2) timer = setTimeout(() => void load(), 2000 * failures);
      }
    }
    void load();
    return () => {
      request.abort();
      clearTimeout(timer);
      controller.current = null;
    };
  }, [uploadId, retry]);

  async function play() {
    const signal = controller.current?.signal;
    if (!signal || signal.aborted || opening.current || suggestion?.state !== "ready" || !suggestion.game) return;
    if (suggestion.runId) {
      router.push(`/kid/games/${encodeURIComponent(suggestion.runId)}`);
      return;
    }
    opening.current = true;
    setBusy(true);
    setPlayError(null);
    startKey.current ??= crypto.randomUUID();
    try {
      const run = await api<GameRun>("/api/games/kid/starter/start", {
        method: "POST",
        body: { uploadId, idempotencyKey: startKey.current },
        signal,
      });
      if (!signal.aborted) router.push(`/kid/games/${encodeURIComponent(run.id)}`);
    } catch (caught) {
      if (!signal.aborted) setPlayError(errorMessage(caught));
    } finally {
      opening.current = false;
      if (!signal.aborted) setBusy(false);
    }
  }

  if (suggestion && !suggestion.enabled) return null;
  if (suggestion?.state === "ready" && suggestion.game)
    return (
      <PlayableGameCard
        className="starter-game"
        label="A game to play now"
        eyebrow="READY TO PLAY"
        game={suggestion.game}
        skill={suggestion.targetSkill}
        busy={busy}
        error={playError}
        resume={!!suggestion.runId}
        onPlay={() => void play()}
      />
    );

  const loading = !suggestion && !loadError;
  return (
    <section className="game-suggestion game-suggestion-soon starter-game" aria-label="A game to play now">
      <span className="game-suggestion-art" aria-hidden="true">🐸</span>
      <div className="game-suggestion-copy">
        <p className="account-eyebrow">A GAME TO PLAY NOW</p>
        <h2>Froggy&apos;s Bridge</h2>
        {loading ? (
          <p role="status"><LoaderCircle className="spinner" size={18} aria-hidden="true" /> Getting Froggy ready…</p>
        ) : (
          <>
            <p>This game isn’t available to play just now.</p>
            <FormError message={loadError} />
            <button className="text-button" onClick={() => setRetry((value) => value + 1)}>Try again</button>
          </>
        )}
      </div>
    </section>
  );
}

export function StarterGame({ uploadId }: { uploadId: string }) {
  const { session } = useAccountSession();
  if (session?.mode !== "kid") return null;
  return <StarterGameContent key={`${session.activeKidProfileId}:${uploadId}`} uploadId={uploadId} />;
}
