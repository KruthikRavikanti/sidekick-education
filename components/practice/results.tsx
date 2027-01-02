"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import { lessonPage, practiceAnswers, practiceDone } from "@/lib/kid-links";
import type { PracticeAnswer, PracticeResults, TopicState } from "@/lib/practice-types";
import { RequireMode } from "../account-session";
import { AccountShell, FormError } from "../account-ui";
import { startGameForSkill } from "../keep-practicing";
import { celebrate } from "./activity";
import { MathText, Picture } from "./math";
import { BackLink, knows, Parts, useLoaded, Waiting } from "./pick";
import { useStartPuzzles } from "./start";

const headline = (score: number) =>
  score >= 8 ? "You’ve got this!" : score >= 5 ? "Nice work! You’re getting there." : "Good try! Let’s build up to it.";

/** Ends a sentence, unless the name it ends with already does: "How many times as many?" */
const ended = (text: string) => (/[.?!]$/.test(text) ? text : `${text}.`);

/** "Multiplying, Rounding and Area" */
const listed = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

// What the child reads next to a topic. Nothing here says wrong: it says what comes next.
const SHOWN: Record<NonNullable<TopicState>, string> = { know: "You know this", almost: "Almost", learn: "Learn this", new: "New to you" };
type Whole = NonNullable<PracticeResults["checkUp"]>;

/** Everything a check-up showed, unit by unit, like the topics on the grade's own page. A tap on a topic starts its puzzles. */
function WhatYouShowed({ whole, busy, onTopic }: { whole: Whole; busy: boolean; onTopic: (id: string) => void }) {
  // Topics that others build on come first. A child is never told that they are from an earlier grade.
  const first = whole.earlier.filter((topic) => topic.state !== "know");
  const units = [...(first.length ? [{ id: "first", name: "Start here", topics: first }] : []), ...whole.units];
  const [opened, setOpened] = useState<string | null>(() => (units.find((unit) => unit.topics.some((topic) => topic.state === "learn")) ?? units.find((unit) => unit.topics.some((topic) => topic.state && topic.state !== "know")) ?? null)?.id ?? null);
  return (
    <div className="px-showed">
      <h2>What you showed us</h2>
      <div className="px-units">
        {units.map((unit) => {
          const asked = unit.topics.filter((topic) => topic.state);
          const known = asked.filter((topic) => topic.state === "know").length;
          const open = opened === unit.id;
          return (
            <section key={unit.id} className={`px-unit${open ? " px-open-unit" : ""}`}>
              <h3>
                <button type="button" aria-expanded={open} onClick={() => setOpened(open ? null : unit.id)}>
                  <span>{unit.name}</span>
                  <small>
                    <span className="px-known-dots" aria-hidden="true">{unit.topics.map((topic) => <i key={topic.id} className={`px-known-${topic.state ?? "none"}`} />)}</span>
                    {known ? `${known} of ${asked.length}` : asked.length ? `${asked.length} to learn` : "Later"}
                  </small>
                </button>
              </h3>
              {open ? (
                <ul>
                  {unit.topics.map((topic) => (
                    <li key={topic.id}>
                      <button type="button" className="px-topic" disabled={busy} onClick={() => onTopic(topic.id)}>
                        <span><strong>{topic.name}</strong></span>
                        {topic.state ? <em className={`px-says-${topic.state}`}>{SHOWN[topic.state]}</em> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Results({ testId }: { testId: string }) {
  const path = `/api/practice/kid/tests/${encodeURIComponent(testId)}/results`;
  const { data, error, setData } = useLoaded<PracticeResults>(path);
  const { start, busy, dialog } = useStartPuzzles();
  const [starting, setStarting] = useState(false);
  const [trouble, setTrouble] = useState<string | null>(null);
  const [party, setParty] = useState(false);
  const router = useRouter();
  const alive = useRef(true);
  const building = data?.lesson?.state === "building" || !!data?.checkUp?.lessons.some((one) => one.state === "building");

  useEffect(() => {
    alive.current = true;
    let timer = 0;
    try {
      const yes = window.sessionStorage.getItem(celebrate(testId)) === "yes";
      setParty(yes);
      // Once is enough: coming back to this page later is quiet.
      if (yes) timer = window.setTimeout(() => window.sessionStorage.removeItem(celebrate(testId)), 2500);
    } catch {
      setParty(false);
    }
    return () => {
      alive.current = false;
      window.clearTimeout(timer);
    };
  }, [testId]);

  // A lesson takes a few minutes to make. Look again until it is here or it isn't coming.
  useEffect(() => {
    if (!building) return;
    let looks = 0;
    const request = new AbortController();
    const timer = window.setInterval(() => {
      if (looks++ > 120) return window.clearInterval(timer);
      void api<PracticeResults>(path, { signal: request.signal })
        .then((next) => {
          if (!request.signal.aborted) setData(next);
        })
        .catch(() => undefined);
    }, 5000);
    return () => {
      request.abort();
      window.clearInterval(timer);
    };
  }, [building, path, setData]);

  async function play(skillId: string) {
    if (starting) return;
    setStarting(true);
    setTrouble(null);
    try {
      const run = await startGameForSkill(skillId);
      if (alive.current) router.push(`/kid/games/${encodeURIComponent(run)}`);
    } catch (caught) {
      if (!alive.current) return;
      setTrouble(errorMessage(caught));
      setStarting(false);
    }
  }

  if (!data)
    return (
      <AccountShell kind="kid">
        {error ? (
          <div className="px-trouble" role="alert">
            <p>{error}</p>
            <Link className="button primary" href="/kid" prefetch={false}>Back to my page</Link>
          </div>
        ) : <Waiting />}
      </AccountShell>
    );
  const { lesson, game, more, score, checkUp: whole } = data;
  const confetti = party ? <div className="px-confetti" aria-hidden="true">{Array.from({ length: 26 }, (_, index) => <i key={index} style={{ ["--n" as string]: index }} />)}</div> : null;
  if (whole && !whole.done)
    return (
      <AccountShell kind="kid">
        <section className="px-results">
          {confetti}
          <div className="px-result-hero">
            <h1>{whole.over ? "Nice work!" : `Part ${whole.part} is done!`}</h1>
            <p>{whole.over ? "You’re finished with these puzzles." : `${whole.parts - whole.part} more to go. Take a break any time. We’ll keep your place.`}</p>
            {whole.over ? null : <Parts done={whole.part} parts={whole.parts} />}
          </div>
          {dialog}
          <div className="px-result-links">
            {whole.over ? null : (
              <button type="button" className="px-main" disabled={busy} onClick={() => void start({ kind: "grade", grade: whole.grade })}>Start part {whole.part + 1}</button>
            )}
            <Link className={whole.over ? "px-main" : "px-quiet"} href="/kid" prefetch={false}>Back to my page</Link>
          </div>
        </section>
      </AccountShell>
    );
  const how = whole ? knows(score, data.total, whole.label) : data.kind === "spot" ? `You got ${score} of ${data.total}.` : ended(`You got ${score} of ${data.total} on ${data.topic}`);
  // One topic can lead to one lesson, and a whole grade to a few.
  const lessons = whole ? whole.lessons : lesson ? [lesson] : [];
  const ready = lessons.filter((one) => one.state === "ready" && one.id);
  const making = lessons.filter((one) => one.state === "building").length;
  const tomorrow = lessons.some((one) => one.state === "tomorrow");
  // One big button: the lesson once it is ready, or else the game, or else more puzzles.
  const main = ready.length ? "lesson" : game ? "game" : more ? "more" : "home";
  return (
    <AccountShell kind="kid">
      <section className="px-results">
        {confetti}
        <div className="px-result-hero">
          <h1>{headline(whole ? (score / Math.max(1, data.total)) * 10 : score)}</h1>
          {how ? <p>{how}</p> : null}
          {data.knows.length ? <p>You know: {listed(data.knows)}</p> : null}
          {data.learnNext ? <p>Learn next: {data.learnNext}</p> : null}
          {(data.kind === "spot" || whole) && !data.learnNext ? <p>You know all of this!</p> : null}
        </div>
        {ready.map((one, index) => (
          <div key={one.id} className="px-result-block px-result-lesson" role="status">
            <h2>Your lesson is ready: {one.topic}</h2>
            <Link className={index ? "px-second" : "px-main"} href={lessonPage(one.id!)} prefetch={false}>Watch it</Link>
          </div>
        ))}
        {making || tomorrow ? (
          <div className="px-result-block px-result-lesson" role="status">
            <h2>
              {making > 1 ? `We’re making you ${making} lessons. They’ll be here soon.` : making ? "We’re making you a lesson. It’ll be here soon." : "Your next lesson will be ready tomorrow."}
              {making && tomorrow ? " One more will be ready tomorrow." : ""}
            </h2>
          </div>
        ) : null}
        {game ? (
          <div className="px-result-block px-result-game">
            <h2>Play a game: {game.topic}</h2>
            <button type="button" className={main === "game" ? "px-main" : "px-second"} disabled={starting} onClick={() => void play(game.skillId)}>
              {starting ? "Starting…" : "Play"}
            </button>
          </div>
        ) : null}
        <FormError message={trouble} />
        {dialog}
        {whole ? <WhatYouShowed whole={whole} busy={busy} onTopic={(topicId) => void start({ kind: "topic", topicId })} /> : null}
        <div className="px-result-links">
          {more ? (
            <button type="button" className={main === "more" ? "px-main" : "px-second"} disabled={busy} onClick={() => void start({ kind: "topic", topicId: more.topicId })}>
              {more.easier || data.kind !== "topic" ? `Try ${more.topic}` : "Do 10 more"}
            </button>
          ) : null}
          <Link className="px-quiet" href={practiceAnswers(testId)} prefetch={false}>See my answers</Link>
          <Link className={main === "home" ? "px-main" : "px-quiet"} href="/kid" prefetch={false}>Back to my page</Link>
        </div>
      </section>
    </AccountShell>
  );
}

/** One puzzle after the set is finished: the question, what was said, and the right answer. For the child and the parent. */
export function AnswerRow({ row, said, notLearned, right }: { row: PracticeAnswer; said: string; notLearned: string; right: (row: PracticeAnswer) => React.ReactNode }) {
  return (
    <li className={`px-answered px-was-${row.result}`}>
      <span className="px-number-badge" aria-hidden="true">{row.position}</span>
      <div>
        <p className="px-asked"><MathText text={row.prompt} /></p>
        {row.picture ? <Picture className="px-answer-picture" src={row.picture} alt={row.pictureAlt ?? ""} /> : null}
        <p>{row.said === null ? notLearned : <>{said} <MathText text={row.said} />{/[.?!]$/.test(row.said) ? "" : "."}</>}</p>
      </div>
      <p className="px-verdict">{right(row)}</p>
    </li>
  );
}
function Answers({ testId }: { testId: string }) {
  const { data, error } = useLoaded<{ answers: PracticeAnswer[] }>(`/api/practice/kid/tests/${encodeURIComponent(testId)}/answers`);
  return (
    <AccountShell kind="kid">
      <section className="px-page px-answers">
        <BackLink href={practiceDone(testId)}>Results</BackLink>
        <h1>Your answers</h1>
        <FormError message={error} />
        {data ? (
          <ol>
            {data.answers.map((row) => (
              <AnswerRow
                key={row.position}
                row={row}
                said="You said"
                notLearned="You haven’t learned this yet."
                right={(one) =>
                  one.result === "right" ? "Right" : (
                    <>{one.result === "wrong" ? "Let’s look again. The answer is " : "New to you. The answer is "}<MathText text={ended(one.answer)} /></>
                  )
                }
              />
            ))}
          </ol>
        ) : error ? null : <Waiting />}
      </section>
    </AccountShell>
  );
}

export const PracticeResultsPage = ({ testId }: { testId: string }) => <RequireMode mode="kid"><Results key={testId} testId={testId} /></RequireMode>;
export const PracticeAnswersPage = ({ testId }: { testId: string }) => <RequireMode mode="kid"><Answers key={testId} testId={testId} /></RequireMode>;
