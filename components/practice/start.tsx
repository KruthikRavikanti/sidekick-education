"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, APIError, errorMessage } from "@/lib/account-api";
import { practiceTest } from "@/lib/kid-links";
import type { PracticeHome } from "@/lib/practice-types";
import { FormError } from "../account-ui";

type Wanted = { kind: "topic" | "spot" | "grade"; topicId?: string; grade?: string };

/** Starts 10 puzzles: a topic, Find my spot, or the next part of a check-up over a whole grade. When others are half done, the child picks: finish those first, or start these. */
export function useStartPuzzles() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asked, setAsked] = useState<{ wanted: Wanted; testId: string; topic: string } | null>(null);
  const inFlight = useRef(false);
  const box = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (asked && !box.current?.open) box.current?.showModal();
  }, [asked]);

  async function start(wanted: Wanted, replace = false) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      const made = await api<{ id: string }>("/api/practice/kid/tests", { method: "POST", body: { ...wanted, replace } });
      router.push(practiceTest(made.id));
      return; // stays busy until the puzzle opens
    } catch (caught) {
      if (caught instanceof APIError && caught.code === "practice_unfinished") {
        const home = await api<PracticeHome>("/api/practice/kid/home").catch(() => null);
        if (home?.card?.kind === "resume") setAsked({ wanted, testId: home.card.testId, topic: home.card.topic });
        else setError(errorMessage(caught));
      } else setError(errorMessage(caught));
    }
    inFlight.current = false;
    setBusy(false);
  }

  const dialog = (
    <>
      <FormError message={error} />
      {asked ? (
        <dialog ref={box} className="px-ask" aria-labelledby="px-ask-title" onClose={() => setAsked(null)}>
          <h2 id="px-ask-title">Finish {asked.topic} first, or start this one?</h2>
          <div>
            <button type="button" className="button primary" onClick={() => router.push(practiceTest(asked.testId))}>Keep going</button>
            <button
              type="button"
              className="button secondary"
              disabled={busy}
              onClick={() => {
                setAsked(null);
                void start(asked.wanted, true);
              }}
            >
              Start this one
            </button>
          </div>
        </dialog>
      ) : null}
    </>
  );
  return { start, busy, dialog };
}
