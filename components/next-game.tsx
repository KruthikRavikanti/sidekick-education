"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { APIError, errorMessage } from "@/lib/account-api";
import { startNextGame } from "./keep-practicing";

/** "Play my next game": finds it, opens it, and has a kind line ready when it can't. */
export function useNextGame() {
  const router = useRouter();
  const [finding, setFinding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    return () => { request.abort(); controller.current = null; };
  }, []);

  async function play() {
    const signal = controller.current?.signal;
    if (inFlight.current || !signal || signal.aborted) return;
    inFlight.current = true;
    setFinding(true);
    setMessage(null);
    let navigating = false;
    try {
      const runId = await startNextGame(signal);
      if (signal.aborted) return;
      if (runId) {
        navigating = true;
        router.push(`/kid/games/${encodeURIComponent(runId)}`);
      } else {
        setMessage("No new game yet. Snap a page and we'll make one!");
      }
    } catch (caught) {
      // A child gets a kind line, not the server's reason. A lost connection says so.
      if (!signal.aborted)
        setMessage(caught instanceof APIError ? "Something went wrong. Try again in a moment." : errorMessage(caught));
    } finally {
      if (!signal.aborted && !navigating) {
        inFlight.current = false;
        setFinding(false);
      }
    }
  }
  return { play, finding, message };
}
