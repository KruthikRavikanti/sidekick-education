"use client";

import Link from "next/link";
import { LoaderCircle, RefreshCw, Volume2, VolumeX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, APIError, errorMessage } from "@/lib/account-api";
import { practiceDone } from "@/lib/kid-links";
import type { CardData, PracticePuzzle, PracticeQuestion } from "@/lib/practice-types";
import { RequireMode } from "../account-session";
import { AccountShell } from "../account-ui";
import { ELEMENTS } from "./boards";
import { MathText, Picture, PictureTrouble } from "./math";
import { canSpeak, pop, quiet, setSoundOn, soundOn, speak } from "./sound";

type Open = Extract<PracticePuzzle, { finished: false }>;
const YOUNG = new Set(["K", "1", "2"]);
const kept = (id: string, position: number) => `sidekick-puzzle:${id}:${position}`;
/** Set when the tenth puzzle goes in, so the results page can celebrate once. */
export const celebrate = (id: string) => `sidekick-puzzle-done:${id}`;

/** Ten stones and the mascot. It hops on after every answer, right or wrong, and never says how it is going. */
function Path({ position, total }: { position: number; total: number }) {
  return (
    <div className="px-path" role="img" aria-label="Your path of puzzles" style={{ ["--at" as string]: (position - 1) / (total - 1) }}>
      {Array.from({ length: total }, (_, index) => (
        <i key={index} className={index < position - 1 ? "px-stone px-past" : index === position - 1 ? "px-stone px-now" : "px-stone"}>
          {index === total - 1 ? <img src="/practice/art/flag.webp" alt="" /> : null}
        </i>
      ))}
      <img key={position} className="px-hopper" src="/sidekick-mascot.svg" alt="" />
    </div>
  );
}

/** The question's picture. When counting is the point, a tap leaves a mark on what was counted. */
function QuestionPicture({ question }: { question: PracticeQuestion }) {
  const [marks, setMarks] = useState<{ x: number; y: number }[]>([]);
  if (!question.picture) return null;
  const picture = <Picture src={question.picture} alt={question.pictureAlt ?? ""} />;
  if (!question.setup.tapPicture) return <div className="px-picture">{picture}</div>;
  return (
    <div className="px-picture">
      <div
        className="px-counted"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const point = { x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 };
          const near = marks.findIndex((mark) => Math.hypot(((mark.x - point.x) * box.width) / 100, ((mark.y - point.y) * box.height) / 100) < 18);
          pop();
          setMarks(near >= 0 ? marks.filter((_, index) => index !== near) : [...marks, point]);
        }}
      >
        {picture}
        {marks.map((mark, index) => <i key={index} style={{ left: `${mark.x}%`, top: `${mark.y}%` }} aria-hidden="true" />)}
      </div>
    </div>
  );
}

function Puzzle({ puzzle, onSaved, onGone }: { puzzle: Open; onSaved: (next: PracticePuzzle) => void; onGone: (message: string) => void }) {
  const { question, position, total, id } = puzzle;
  const { setup } = question;
  const young = YOUNG.has(puzzle.grade);
  const element = ELEMENTS[question.element];
  const first = useMemo(() => element?.start(setup), [element, setup]);
  const [state, setState] = useState<unknown>(() => {
    try {
      const saved = window.localStorage.getItem(kept(id, position));
      return saved ? JSON.parse(saved) : first;
    } catch {
      return first;
    }
  });
  const [told, setTold] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [broken, setBroken] = useState<string[]>([]);
  const inFlight = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [round, setRound] = useState(0);

  const touched = JSON.stringify(state) !== JSON.stringify(first);
  const answer = element && touched ? element.answer(setup, state) : null;
  const ready = answer !== null && broken.length === 0;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    // Kindergarten to grade 2 hear the question when it opens.
    if (young && soundOn()) speak(question.say);
    return quiet;
  }, [young, question.say]);

  const change = useCallback(
    (next: unknown) => {
      setState(next);
      setNote(null);
      try {
        window.localStorage.setItem(kept(id, position), JSON.stringify(next));
      } catch {
        // A board that can't be kept on this device starts again next time.
      }
    },
    [id, position],
  );
  const tell = useCallback((text: string) => setTold(text), []);
  const say = useCallback(
    (card: string) => {
      if (!young || !soundOn() || !question.sayCards) return;
      const cards: CardData[] = setup.left ? [...setup.left, ...setup.right] : (setup.cards ?? setup.pieces ?? []);
      const index = cards.findIndex((item) => item.id === card);
      if (index >= 0) speak(question.sayCards[index]);
    },
    [young, question.sayCards, setup],
  );
  const report = useCallback((picture: string, off: boolean) => {
    setBroken((list) => (off === list.includes(picture) ? list : off ? [...list, picture] : list.filter((item) => item !== picture)));
  }, []);

  async function save(notLearned = false) {
    if (inFlight.current || (!notLearned && !ready)) return;
    inFlight.current = true;
    setSaving(true);
    setNote(null);
    quiet();
    try {
      const next = await api<PracticePuzzle>(`/api/practice/kid/tests/${encodeURIComponent(id)}/answers`, {
        method: "POST",
        body: notLearned ? { position, notLearned: true } : { position, answer },
      });
      try {
        window.localStorage.removeItem(kept(id, position));
      } catch {
        // Nothing to clear.
      }
      pop(true);
      onSaved(next);
    } catch (caught) {
      inFlight.current = false;
      setSaving(false);
      const code = caught instanceof APIError ? caught.code : "";
      if (code === "practice_taken_back" || code === "practice_dropped") onGone(errorMessage(caught));
      else if (code === "check_number") setNote("Check your number.");
      else setNote("We couldn’t save that. Try again.");
    }
  }

  if (!element)
    return (
      <div className="px-trouble" role="alert">
        <p>This puzzle needs a newer page.</p>
        <button type="button" className="button primary" onClick={() => window.location.reload()}>Load it again</button>
      </div>
    );
  const { Board } = element;
  return (
    <section className={`px-activity${young ? " px-young" : ""}`} aria-label="Puzzle">
      <Path position={position} total={total} />
      <h1 ref={heading} tabIndex={-1} className="px-question"><MathText text={question.prompt} /></h1>
      <PictureTrouble.Provider value={report}>
        <QuestionPicture key={`picture${round}`} question={question} />
        <div className="px-stage" data-element={question.element}>
          <Board key={round} q={question} setup={setup} young={young} state={state} set={change} tell={tell} say={say} />
        </div>
      </PictureTrouble.Provider>
      <p className="sr-only" aria-live="polite">{told}</p>
      <div className="px-actions">
        <button
          type="button"
          className="px-quiet"
          disabled={!touched || saving}
          onClick={() => {
            change(first);
            setRound((value) => value + 1);
            tell("The board is back to how it started.");
          }}
        >
          <RefreshCw size={16} aria-hidden="true" /> Start over
        </button>
        {note ? <p className="px-note" role="alert">{note}</p> : null}
        <button type="button" className="px-next" disabled={!ready || saving} onClick={() => void save()}>
          {position === total ? "Finish" : "Next"}
        </button>
        <button type="button" className="px-quiet" disabled={saving} onClick={() => void save(true)}>
          I haven’t learned this yet
        </button>
      </div>
    </section>
  );
}

function ActivityContent({ testId }: { testId: string }) {
  const router = useRouter();
  const [puzzle, setPuzzle] = useState<PracticePuzzle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gone, setGone] = useState<string | null>(null);
  const [sound, setSound] = useState(true);
  const [voice, setVoice] = useState(false);

  useEffect(() => {
    setSound(soundOn());
    setVoice(canSpeak());
  }, []);

  const show = useCallback(
    (next: PracticePuzzle, finished = false) => {
      if (!next.finished) return setPuzzle(next);
      if (finished)
        try {
          window.sessionStorage.setItem(celebrate(next.id), "yes");
        } catch {
          // No confetti this time.
        }
      router.replace(practiceDone(next.id));
    },
    [router],
  );
  const leave = useCallback(
    (message: string) => {
      setGone(message);
      window.setTimeout(() => router.push("/kid"), 2600);
    },
    [router],
  );

  useEffect(() => {
    const request = new AbortController();
    void api<PracticePuzzle>(`/api/practice/kid/tests/${encodeURIComponent(testId)}`, { signal: request.signal })
      .then((next) => {
        if (!request.signal.aborted) show(next);
      })
      .catch((caught) => {
        if (request.signal.aborted) return;
        if (caught instanceof APIError && ["practice_taken_back", "practice_dropped"].includes(caught.code)) leave(errorMessage(caught));
        else setError(errorMessage(caught));
      });
    return () => request.abort();
  }, [testId, show, leave]);

  const open = puzzle && !puzzle.finished ? puzzle : null;
  return (
    <AccountShell kind="kid">
      <div className="px-top">
        <Link href="/kid" prefetch={false} className="px-leave">Save and leave</Link>
        <span>
          <button
            type="button"
            className="px-quiet"
            aria-pressed={!sound}
            aria-label={sound ? "Turn sound off" : "Turn sound on"}
            onClick={() => {
              setSoundOn(!sound);
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
          </button>
          {voice && open ? (
            <button type="button" className="px-read" onClick={() => speak(open.question.say)}>Read it to me</button>
          ) : null}
        </span>
      </div>
      {gone || error ? (
        <div className="px-trouble" role="alert">
          <p>{gone ?? error}</p>
          <Link className="button primary" href="/kid" prefetch={false}>Back to my page</Link>
        </div>
      ) : open ? (
        <Puzzle key={`${open.id}:${open.position}`} puzzle={open} onSaved={(next) => show(next, true)} onGone={leave} />
      ) : (
        <div className="px-waiting" role="status">
          <LoaderCircle className="spinner" size={28} aria-hidden="true" />
          <p>Getting your puzzles ready…</p>
        </div>
      )}
    </AccountShell>
  );
}

export function PracticeActivity({ testId }: { testId: string }) {
  return (
    <RequireMode mode="kid">
      <ActivityContent key={testId} testId={testId} />
    </RequireMode>
  );
}
