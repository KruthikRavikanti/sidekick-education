"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, MessageCircle, Play, Users } from "lucide-react";
import { AccountShell, Avatar } from "./account-ui";
import { RequireMode, useAccountSession } from "./account-session";
import { KeepPracticing, startNextGame } from "./keep-practicing";
import { WorksheetReader } from "./worksheet-reader";
import { TourSpot, advanceTour } from "./tour";

function KidContent() {
  const { session } = useAccountSession();
  const child = session!.activeKid!;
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
    } catch {
      if (!signal.aborted)
        setMessage("Something went wrong. Try again in a moment.");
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
        <Avatar avatar={child.avatarKey} size="large" />
        <h1>Hey, {child.firstName}!</h1>
        <p>What do you want to do today?</p>
        <button className="kid-next" type="button" disabled={finding} onClick={() => void playNext()}>
          <Play size={26} aria-hidden="true" fill="currentColor" />
          {finding ? "Finding your game…" : "Play my next game"}
        </button>
        {message ? <p className="kid-next-status" role="status">{message}</p> : null}
      </section>
      <KeepPracticing />
      <div className="kid-actions">
        <Link
          className="kid-action-card homework-action"
          data-tour="upload"
          href="/kid/homework"
          prefetch={false}
          onClick={() => advanceTour("upload", "done")}
        >
          <span className="kid-action-icon">
            <BookOpen size={29} aria-hidden="true" />
          </span>
          <h2>Upload work</h2>
          <p>Snap a photo of your math or reading homework.</p>
          <span className="kid-action-arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
      </div>
      <TourSpot step="upload" at={5} target='[data-tour="upload"]' title="Upload their work" next={{ label: "Finish tour", to: "done" }}>
        Snap a photo or add a PDF of their homework. Sidekick finds what they’re stuck on and makes a game and a short lesson for it. Check in anytime from Parent.
      </TourSpot>
      <section className="kid-chat-placeholder">
        <MessageCircle size={20} aria-hidden="true" />
        <div>
          <h2>Your learning chat is on its way.</h2>
          <p>For now, start by uploading your work.</p>
        </div>
        <input
          aria-label="Learning chat coming soon"
          disabled
          placeholder="Chat is coming soon"
        />
      </section>
      <section className="kid-steps" aria-labelledby="kid-steps-title">
        <h2 id="kid-steps-title">How it goes</h2>
        <ol>
          <li>Snap your page</li>
          <li>See what Sidekick found</li>
          <li>Play a game made for you</li>
        </ol>
      </section>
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
  const { session, toPicker } = useAccountSession();
  return (
    <>
      <nav className="kid-reader-toolbar" aria-label="Student work navigation">
        <Link href="/kid" prefetch={false}>
          <ChevronLeft size={16} aria-hidden="true" />
          {session!.activeKid!.firstName}’s home
        </Link>
        <button
          className="text-button"
          onClick={() => void toPicker().catch(() => {})}
        >
          <Users size={16} aria-hidden="true" />
          Switch profile
        </button>
      </nav>
      <WorksheetReader key={session!.activeKidProfileId} initialUploadId={uploadId} />
    </>
  );
}
export function KidHomework({ uploadId }: { uploadId?: string }) {
  return (
    <RequireMode mode="kid">
      <HomeworkContent uploadId={uploadId} />
    </RequireMode>
  );
}
