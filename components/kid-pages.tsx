"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Camera, ChevronLeft, Play } from "lucide-react";
import { APIError, errorMessage } from "@/lib/account-api";
import { AccountShell, FormError, TopBar, useSwitchProfile } from "./account-ui";
import { RequireMode, useAccountSession } from "./account-session";
import { KeepPracticing, startNextGame } from "./keep-practicing";
import { PageAdded } from "./page-added";
import { PracticeCard, SentPuzzles, usePracticeHome } from "./practice/home";
import { PieceFace, PieceShape, useNarrow } from "./puzzle-piece";
import { WorksheetReader } from "./worksheet-reader";
import { finishTour } from "./tour";

function KidContent() {
  const { session } = useAccountSession();
  const child = session!.activeKid!;
  const router = useRouter();
  const puzzles = usePracticeHome();
  const narrow = useNarrow();
  const young = ["K", "1", "2"].includes(child.grade);
  const [finding, setFinding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    return () => { request.abort(); controller.current = null; };
  }, []);

  async function playNext() {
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

  return (
    <AccountShell kind="kid">
      <section className="kid-welcome">
        <h1>Hey, {child.firstName}!</h1>
        <button className="kid-next" type="button" disabled={finding} onClick={() => void playNext()}>
          <Play size={20} aria-hidden="true" fill="currentColor" />
          {finding ? "Finding your game…" : "Play my next game"}
        </button>
        {message ? <p className="kid-next-status" role="status">{message}</p> : null}
      </section>
      <div className="kid-notes">
        <PageAdded />
        <SentPuzzles home={puzzles} />
      </div>
      {/* The two big things to do are two puzzle pieces that fit together. */}
      <div className="kid-actions">
        <Link
          className="kid-action-card homework-action"
          data-tour="upload"
          href="/kid/homework"
          prefetch={false}
          onClick={finishTour}
        >
          <PieceShape shade="orange" edges={narrow ? [0, 0, 1, 0] : [1, 1, 0, 0]} knob={narrow ? 50 : 62} />
          <span className="kid-action-title">
            <PieceFace who="orange" />
            <h2>Upload work</h2>
          </span>
          <span className="kid-action-sheet lined-paper">
            <span className="handwriting" aria-hidden="true">
              <span>{young ? "2 + 3 = 5" : "7 × 8 = 56"}</span>
              <span>{young ? "4 + 1 =" : "6 × 9 ="}</span>
            </span>
            <span className="kid-action-go">
              <Camera size={20} aria-hidden="true" />
              Take a photo
            </span>
          </span>
        </Link>
        <PracticeCard home={puzzles} young={young} narrow={narrow} />
      </div>
      <KeepPracticing />
    </AccountShell>
  );
}
export function KidHome() {
  const { session } = useAccountSession();
  return (
    <RequireMode mode="kid">
      <KidContent key={`${session?.activeKidProfileId}:${session?.version}`} />
    </RequireMode>
  );
}

function HomeworkContent({ uploadId }: { uploadId?: string }) {
  const { session } = useAccountSession();
  const { go, busy, error } = useSwitchProfile();
  return (
    <WorksheetReader
      key={session!.activeKidProfileId}
      initialUploadId={uploadId}
      header={
        <>
          <TopBar kind="kid" home="/" switcher={{ go, busy }} />
          <nav className="kid-reader-toolbar" aria-label="Student work navigation">
            <Link className="account-back" href="/kid" prefetch={false}>
              <ChevronLeft size={16} aria-hidden="true" />
              {session!.activeKid!.firstName}’s home
            </Link>
          </nav>
          {error && (
            <div className="kid-reader-error">
              <FormError message={error} />
            </div>
          )}
        </>
      }
    />
  );
}
export function KidHomework({ uploadId }: { uploadId?: string }) {
  return (
    <RequireMode mode="kid">
      <HomeworkContent uploadId={uploadId} />
    </RequireMode>
  );
}
