"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import { keepTrying } from "@/lib/keep-trying";
import { gamePage, practiceDone, uploadPage } from "@/lib/kid-links";
import type { GameRun, GameSuggestionData } from "@/lib/game-types";
import type { PracticeResults } from "@/lib/practice-types";
import type { AnotherAsk, LessonView } from "@/lib/lesson-types";
import { RequireMode } from "./account-session";
import { AccountShell, FormError } from "./account-ui";
import { GameFrame, type GameFrameMessage } from "./game-frame";
import { LessonAnother } from "./lesson-another";
import { useLessonSound } from "./lesson-sound";

/** What the lesson says about the step the child is on, or null when it is not what a lesson sends. */
function readAsk(value: unknown): AnotherAsk | null {
  const said = value as Record<string, unknown> | null;
  if (!said || typeof said !== "object" || typeof said.ask !== "string" || !said.ask) return null;
  const whole = (item: unknown, most: number) =>
    Number.isInteger(item) ? Math.min(Math.max(Number(item), 0), most) : 0;
  return {
    part: whole(said.part, 20),
    ask: said.ask.slice(0, 200),
    piece: typeof said.piece === "string" && /^[a-z0-9]{0,40}$/.test(said.piece) ? said.piece : "",
    seen: whole(said.seen, 50),
  };
}

/**
 * One lesson, played in the same locked frame games use: scripts only, its own
 * empty origin, and a policy that blocks every network request from inside it.
 * The lesson's pictures, words and voice are all inside the page it is given.
 */
function LessonContent({ lessonId, fromHome = false }: { lessonId: string; fromHome?: boolean }) {
  const [lesson, setLesson] = useState<LessonView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stopped, setStopped] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // Set when the child leaves the lesson's own last screen: what they can do next.
  const [next, setNext] = useState<{ game: boolean } | null>(null);
  const [starting, setStarting] = useState(false);
  // The step the child asked to see another way, while that is up. The lesson waits underneath, on the same step.
  const [other, setOther] = useState<AnotherAsk | null>(null);
  const under = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const startKey = useRef<string | null>(null);
  // The skill of the game that goes with a lesson made from practice puzzles.
  const practiceSkill = useRef<string | null>(null);
  const router = useRouter();
  useLessonSound(lesson?.frameVersion, lesson?.messageToken);

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    void api<LessonView>(`/api/lessons/kid/${encodeURIComponent(lessonId)}`, {
      signal: request.signal,
    })
      .then((result) => {
        if (!request.signal.aborted) setLesson(result);
      })
      .catch((caught) => {
        if (!request.signal.aborted) setError(errorMessage(caught));
      });
    return () => {
      request.abort();
      controller.current = null;
    };
  }, [lessonId]);

  async function onMessage(message: GameFrameMessage) {
    const signal = controller.current?.signal;
    if (!lesson || !signal || signal.aborted) return;
    if (message.type === "finish") {
      // Kept for the family's history. Watching again is its own record. The
      // lesson goes on whether or not this is saved, so a failure is not shown.
      // One key for every try, so a watch is counted once.
      const body = {
        token: lesson.messageToken,
        key: crypto.randomUUID(),
        result: message.result,
      };
      void keepTrying(
        () => api(`/api/lessons/kid/${encodeURIComponent(lesson.id)}/finish`, { method: "POST", body, signal }),
        signal,
      ).catch(() => undefined);
      return;
    }
    if (message.type === "another") {
      const step = readAsk(message.result);
      if (step) setOther(step);
      return;
    }
    if (message.type !== "next") return;
    // Offer the game for the same page when one is ready. If that cannot be
    // read, watching again and going home still work.
    let game = false;
    try {
      if (lesson.uploadId) {
        const suggestion = await api<GameSuggestionData>(
          `/api/games/kid/suggestion?uploadId=${encodeURIComponent(lesson.uploadId)}`,
          { signal },
        );
        game = suggestion.enabled && suggestion.state === "ready" && !!suggestion.game;
      } else if (lesson.practiceTestId) {
        const results = await api<PracticeResults>(
          `/api/practice/kid/tests/${encodeURIComponent(lesson.practiceTestId)}/results`,
          { signal },
        );
        // A check-up leads to several lessons: the game here is on the skill of this one.
        const play = results.partGame ?? results.game;
        game = !!play;
        practiceSkill.current = play?.skillId ?? null;
      }
    } catch {
      game = false;
    }
    if (!signal.aborted) setNext({ game });
  }

  async function playGame() {
    const signal = controller.current?.signal;
    if (!lesson || starting || !signal || signal.aborted) return;
    setStarting(true);
    setError(null);
    startKey.current ??= crypto.randomUUID();
    try {
      const run = await api<GameRun>("/api/games/kid/start", {
        method: "POST",
        body: {
          ...(lesson.uploadId ? { uploadId: lesson.uploadId } : { subskillId: practiceSkill.current }),
          idempotencyKey: startKey.current,
        },
        signal,
      });
      if (!signal.aborted) router.push(gamePage(run.id, lesson.uploadId));
    } catch (caught) {
      if (signal.aborted) return;
      setError(errorMessage(caught));
      setStarting(false);
    }
  }

  function backToStep(how: "seen" | "left" | "none") {
    setOther(null);
    const frame = under.current?.querySelector<HTMLIFrameElement>("iframe.game-frame");
    frame?.contentWindow?.postMessage({ sidekick: lesson?.frameVersion, type: "back", how }, "*");
    frame?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function watchAgain() {
    setNext(null);
    setOther(null);
    setStopped(null);
    setAttempt((value) => value + 1);
  }

  // Back goes to the page this lesson came from (what was read, its lesson and game), or home without one.
  // Opened from the home screen, it goes home.
  const myPage = fromHome ? null : lesson?.practiceTestId ? practiceDone(lesson.practiceTestId) : uploadPage(lesson?.uploadId);
  const back = myPage ?? "/kid";
  const backLabel = myPage ? "Back to my page" : "Back home";

  return (
    <AccountShell kind="kid" backHref={back}>
      <section className="lesson-player">
        {!lesson && !error ? (
          <div className="game-waiting" role="status">
            <LoaderCircle className="spinner" size={26} aria-hidden="true" />
            <p>Getting your lesson ready…</p>
          </div>
        ) : null}
        {lesson ? (
          next ? (
            <div className="game-next" role="status">
              <h2>Nice work! What next?</h2>
              <div className="game-next-actions">
                {next.game ? (
                  <button
                    type="button"
                    className="button primary"
                    disabled={starting}
                    onClick={() => void playGame()}
                  >
                    Play the game
                  </button>
                ) : null}
                <button
                  type="button"
                  className={next.game ? "button secondary" : "button primary"}
                  disabled={starting}
                  onClick={watchAgain}
                >
                  Watch again
                </button>
                <Link className="text-button" href={back}>
                  {myPage ? "Back to my page" : "Done for today"}
                </Link>
              </div>
            </div>
          ) : stopped ? (
            <div className="game-stopped" role="status">
              <h2>This lesson needs a little fix.</h2>
              <p>
                You did nothing wrong. Try it again, or head back and pick
                something else.
              </p>
              <div className="game-stopped-actions">
                <button className="button primary" onClick={watchAgain}>
                  Start again
                </button>
                <Link className="text-button" href={back}>
                  {backLabel}
                </Link>
              </div>
            </div>
          ) : (
            <div className="lesson-stage">
              {other ? <LessonAnother lesson={lesson} ask={other} onBack={backToStep} /> : null}
              <div ref={under} className={other ? "lesson-under waiting" : "lesson-under"} inert={other ? true : undefined}>
                <GameFrame
                  key={attempt}
                  src={`/api/lessons/kid/${encodeURIComponent(lesson.id)}/frame`}
                  title={lesson.title}
                  what="lesson"
                  kit={lesson.frameVersion}
                  token={lesson.messageToken}
                  onMessage={(message) => void onMessage(message)}
                  onStopped={(reason) => setStopped(reason)}
                />
              </div>
            </div>
          )
        ) : null}
        <FormError message={error} />
        {error && !lesson ? (
          <Link className="text-button" href="/kid">
            Back home
          </Link>
        ) : null}
      </section>
    </AccountShell>
  );
}

export function LessonPlayer({ lessonId, fromHome = false }: { lessonId: string; fromHome?: boolean }) {
  return (
    <RequireMode mode="kid">
      <LessonContent key={lessonId} lessonId={lessonId} fromHome={fromHome} />
    </RequireMode>
  );
}
