"use client";

import Link from "next/link";
import { ChevronLeft, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import { PRACTICE, practiceDone, practiceGrade, practiceSpot } from "@/lib/kid-links";
import type { CheckUpStatus, PracticeGrades, PracticeTopics } from "@/lib/practice-types";
import { RequireMode } from "../account-session";
import { AccountShell, FormError } from "../account-ui";
import { MathText } from "./math";
import { wallEdges } from "@/lib/piece";
import { PieceShape, PieceStrip, useNarrow } from "../puzzle-piece";
import { useStartPuzzles } from "./start";

export function useLoaded<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const request = new AbortController();
    void api<T>(path, { signal: request.signal })
      .then((next) => {
        if (!request.signal.aborted) setData(next);
      })
      .catch((caught) => {
        if (!request.signal.aborted) setError(errorMessage(caught));
      });
    return () => request.abort();
  }, [path]);
  return { data, error, setData };
}

export function Waiting() {
  return (
    <div className="px-waiting" role="status">
      <LoaderCircle className="spinner" size={28} aria-hidden="true" />
      <p>One moment…</p>
    </div>
  );
}
export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="px-back" href={href} prefetch={false}>
      <ChevronLeft size={20} aria-hidden="true" />
      {children}
    </Link>
  );
}

/** The grades are a small wall of pieces, four in a row or two on a phone. */
function Grades() {
  const narrow = useNarrow();
  const { data, error } = useLoaded<PracticeGrades>("/api/practice/kid/topics");
  return (
    <AccountShell kind="kid">
      <section className="px-page">
        <BackLink href="/kid">My page</BackLink>
        <h1>Pick a grade</h1>
        <FormError message={error} />
        {data ? (
          <nav className="px-grades" aria-label="Grades">
            {data.grades.map((grade, index) => (
              <Link key={grade.key} href={practiceGrade(grade.key)} prefetch={false} className={grade.key === data.yourGrade ? "px-yours" : undefined} aria-label={`${grade.label}${grade.key === data.yourGrade ? ", your grade" : ""}`}>
                <PieceShape edges={wallEdges(index, data.grades.length, narrow ? 2 : 4)} knob={narrow ? 40 : 52} radius={16} />
                <b>{grade.key}</b>
                {grade.key === data.yourGrade ? <span>Your grade</span> : null}
              </Link>
            ))}
          </nav>
        ) : error ? null : <Waiting />}
      </section>
    </AccountShell>
  );
}

/** How much of the grade they know. A small number out of a big one doesn't help a child, so they read only what they know, or nothing. */
export const knows = (known: number, topics: number, label: string) =>
  known * 3 >= topics ? `You know ${known} of ${topics} topics in ${label}.` : known ? `You know ${known} ${known === 1 ? "topic" : "topics"} in ${label} already.` : null;

/** Four pieces that fit together, one for each part of a check-up. */
export const Parts = ({ done, parts }: { done: number; parts: number }) => (
  <PieceStrip total={parts} done={done} label={`${done} of ${parts} parts done`} className={(index) => (index < done ? "px-stone px-past" : index === done ? "px-stone px-now" : "px-stone")} />
);

/** "Show what you know": puzzles from the whole grade, in parts. It says where the child is, and the button goes on from there. */
function CheckUp({ label, status, busy, onStart }: { label: string; status: CheckUpStatus; busy: boolean; onStart: () => void }) {
  if (status.state === "done")
    return (
      <div className="px-spot-card px-whole-card">
        <div>
          <h2>Show what you know</h2>
          <p>{knows(status.known, status.topics, label) ?? "See what to learn next."}</p>
        </div>
        <div className="px-whole-buttons">
          <Link className="px-sun-button" href={practiceDone(status.testId)} prefetch={false}>See how it went</Link>
          <button type="button" className="px-quiet" disabled={busy} onClick={onStart}>Do it again</button>
        </div>
      </div>
    );
  const half = status.left < 10;
  return (
    <div className="px-spot-card px-whole-card">
      <div>
        <h2>Show what you know</h2>
        <p>{status.state === "start"
          ? `Puzzles from all of ${label}. Find out what you know and what to learn next.`
          : half ? `Part ${status.part} of ${status.parts}. ${status.left} ${status.left === 1 ? "puzzle" : "puzzles"} left.` : `Part ${status.part - 1} is done. ${status.parts - status.part + 1} to go.`}</p>
        <Parts done={status.part - 1} parts={status.parts} />
        {status.state === "start" ? <small>{status.parts} parts, 10 puzzles each. Stop after any part.</small> : null}
      </div>
      <div className="px-whole-buttons">
        <button type="button" className="px-sun-button" disabled={busy} onClick={onStart}>{half ? "Keep going" : status.state === "start" ? "Start" : `Start part ${status.part}`}</button>
      </div>
    </div>
  );
}

function Topics({ grade }: { grade: string }) {
  const { data, error } = useLoaded<PracticeTopics>(`/api/practice/kid/topics?grade=${encodeURIComponent(grade)}`);
  const [opened, setOpened] = useState<string | null | undefined>(undefined);
  const { start, busy, dialog } = useStartPuzzles();
  const open = opened === undefined ? data?.units[0]?.id : opened;
  return (
    <AccountShell kind="kid">
      <section className="px-page">
        <BackLink href={PRACTICE}>Grades</BackLink>
        <h1>{data?.label ?? (grade === "K" ? "Kindergarten" : `Grade ${grade}`)}</h1>
        <FormError message={error} />
        {data ? (
          <>
            <CheckUp label={data.label} status={data.checkUp} busy={busy} onStart={() => void start({ kind: "grade", grade })} />
            {dialog}
            <p className="px-spot-line">Not sure which topic to pick? <Link href={practiceSpot(grade)} prefetch={false}>Find my spot</Link></p>
            <div className="px-units">
              {data.units.map((unit) => (
                <section key={unit.id} className={`px-unit${open === unit.id ? " px-open-unit" : ""}`}>
                  <h2>
                    <button type="button" aria-expanded={open === unit.id} onClick={() => setOpened(open === unit.id ? null : unit.id)}>
                      <span>{unit.name}</span>
                      <small>{unit.topics.length} {unit.topics.length === 1 ? "topic" : "topics"}</small>
                    </button>
                  </h2>
                  {open === unit.id ? (
                    <ul>
                      {unit.topics.map((topic) => (
                        <li key={topic.id}>
                          <button type="button" className="px-topic" disabled={busy} onClick={() => void start({ kind: "topic", topicId: topic.id })}>
                            <span>
                              <strong>{topic.name}</strong>
                              {topic.example ? <small>Like: <MathText text={topic.example} /></small> : null}
                            </span>
                            {topic.score === null ? null : <em>{topic.score} of 10</em>}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>
          </>
        ) : error ? null : <Waiting />}
      </section>
    </AccountShell>
  );
}

function Spot({ grade }: { grade: string }) {
  const { data, error } = useLoaded<PracticeTopics>(`/api/practice/kid/topics?grade=${encodeURIComponent(grade)}`);
  const { start, busy, dialog } = useStartPuzzles();
  return (
    <AccountShell kind="kid">
      <section className="px-page px-find">
        <BackLink href={practiceGrade(grade)}>{data?.label ?? "Topics"}</BackLink>
        <h1>Tap the last topic you feel good about</h1>
        <FormError message={error} />
        {dialog}
        {data ? (
          <>
            {data.units.map((unit) => (
              <section key={unit.id}>
                <h2>{unit.name}</h2>
                <ul>
                  {unit.topics.map((topic) => (
                    <li key={topic.id}>
                      <button type="button" disabled={busy} onClick={() => void start({ kind: "spot", topicId: topic.id })}>{topic.name}</button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <div className="px-not-sure">
              <button type="button" className="px-next" disabled={busy} onClick={() => void start({ kind: "spot", grade })}>I’m not sure</button>
            </div>
          </>
        ) : error ? null : <Waiting />}
      </section>
    </AccountShell>
  );
}

export const PracticeGradesPage = () => <RequireMode mode="kid"><Grades /></RequireMode>;
export const PracticeTopicsPage = ({ grade }: { grade: string }) => <RequireMode mode="kid"><Topics key={grade} grade={grade} /></RequireMode>;
export const PracticeSpotPage = ({ grade }: { grade: string }) => <RequireMode mode="kid"><Spot key={grade} grade={grade} /></RequireMode>;
