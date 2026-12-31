"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";
import { parentLesson } from "@/lib/parent-links";
import type { ParentTest, ParentTests } from "@/lib/practice-types";
import { FormError, intoView } from "../account-ui";
import { ShowMore } from "../show-more";
import { MathText } from "./math";
import { AnswerRow } from "./results";

export const testDay = (value: number) => new Date(value * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const STATUS = { needs_support: "Needs support", check_again: "Check again", new_to_them: "New to them", on_track: "On track now", unassessed: "Not enough to say yet" };

function OneTest({ kidId, testId, onBack, onSkill, onGames }: {
  kidId: string;
  testId: string;
  onBack: () => void;
  onSkill: (id: string) => void;
  onGames: () => void;
}) {
  const [data, setData] = useState<ParentTest | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const request = new AbortController();
    void api<ParentTest>(`/api/practice/parent/${encodeURIComponent(kidId)}/tests/${encodeURIComponent(testId)}`, { signal: request.signal })
      .then((next) => {
        if (!request.signal.aborted) setData(next);
      })
      .catch((caught) => {
        if (!request.signal.aborted) setError(errorMessage(caught));
      });
    return () => request.abort();
  }, [kidId, testId]);
  const back = (
    <button type="button" className="px-back" onClick={onBack}>
      <ChevronLeft size={18} aria-hidden="true" /> Tests
    </button>
  );
  if (!data)
    return (
      <>
        {back}
        <FormError message={error} />
        {error ? null : <p className="dashboard-loading" role="status">Gathering the little details…</p>}
      </>
    );
  const { doing, name } = data;
  return (
    <>
      {back}
      <section className="portal-hero portal-hero-forest">
        <div>
          <h1>{name} got {data.score} of {data.total} on {data.title}</h1>
          <p>{testDay(data.finishedAt)}. {data.sentByParent ? "You sent this." : `${name} picked this.`}</p>
        </div>
      </section>
      {doing ? (
        <section className="px-doing">
          <h2>What Sidekick is doing about it</h2>
          <dl>
            {doing.skills.map((skill, index) => (
              <div key={skill.id}>
                <dt>{STATUS[skill.status]}</dt>
                <dd><button type="button" onClick={() => onSkill(skill.id)}>{skill.name}</button></dd>
                {index === 0 ? (
                  <dl>
                    {doing.lesson && doing.lesson.state !== "failed" ? (
                      <div>
                        <dt>Lesson</dt>
                        <dd>
                          {doing.lesson.state === "ready" && doing.lesson.id ? (
                            <Link href={parentLesson(kidId, doing.lesson.id)} prefetch={false}>
                              {doing.lesson.watchedAt ? `Watched ${testDay(doing.lesson.watchedAt)}` : "Ready"}
                            </Link>
                          ) : doing.lesson.state === "building" ? "Being made" : "Ready tomorrow"}
                        </dd>
                      </div>
                    ) : null}
                    {doing.game ? (
                      <div>
                        <dt>Game</dt>
                        <dd><button type="button" onClick={onGames}>{doing.game.playedAt ? `Played ${testDay(doing.game.playedAt)}` : "Ready"}</button></dd>
                      </div>
                    ) : null}
                    {doing.checkAgainAt ? (
                      <div>
                        <dt>Next try</dt>
                        <dd>From {testDay(doing.checkAgainAt)}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      {data.topics.length ? (
        <section className="px-panel">
          <h2>By topic</h2>
          <ul className="px-by-topic">
            {data.topics.map((line) => (
              <li key={line.topic}><span>{line.topic}</span><b>{line.right} of {line.asked} right</b></li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="px-panel px-answers">
        <h2>Every question</h2>
        <ol>
          {data.answers.map((row) => (
            <AnswerRow
              key={row.position}
              row={row}
              said={`${name} said`}
              notLearned={`${name} hasn’t learned this yet.`}
              right={(one) => (one.result === "right" ? "Right" : <>Right answer: <MathText text={one.answer} /></>)}
            />
          ))}
        </ol>
      </section>
    </>
  );
}

/** The parent's Tests page: send 10 puzzles on a unit, take them back, and read every finished one. */
export function ParentPracticeTests({ kidId, test, onTest, onSkill, onGames }: {
  kidId: string;
  test: string | null;
  onTest: (id: string | null) => void;
  onSkill: (id: string) => void;
  onGames: () => void;
}) {
  const [data, setData] = useState<ParentTests | null>(null);
  const [grade, setGrade] = useState<string | null>(null);
  const [limit, setLimit] = useState(60);
  // `unit`: the row the message is about. null is the page itself.
  const [error, setError] = useState<{ unit: string | null; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  // The unit whose test the child has started, while the parent decides about taking it back.
  const [asking, setAsking] = useState<string | null>(null);
  const base = `/api/practice/parent/${encodeURIComponent(kidId)}/tests`;

  const load = useCallback(
    (signal?: AbortSignal) =>
      api<ParentTests>(`${base}?limit=${limit}${grade ? `&grade=${encodeURIComponent(grade)}` : ""}`, { signal }).then((next) => {
        if (!signal?.aborted) setData(next);
        return next;
      }),
    [base, grade, limit],
  );
  useEffect(() => {
    if (test) return;
    const request = new AbortController();
    const look = () =>
      load(request.signal).then(
        () => setError((now) => (now?.unit === null ? null : now)),
        (caught) => {
          if (!request.signal.aborted) setError((now) => now ?? { unit: null, text: errorMessage(caught) });
        },
      );
    void look();
    // A child may be answering right now, so how far they are keeps up by itself.
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void look();
    }, 15000);
    return () => {
      request.abort();
      clearInterval(timer);
    };
  }, [load, test]);

  async function act(unit: string, sent: string | null, sure = false) {
    if (busy) return;
    setBusy(unit);
    setError(null);
    try {
      if (!sent) await api(base, { method: "POST", body: { unitId: unit } });
      else {
        // Ask with the newest count: the child may have started since this page was opened.
        const now = sure ? null : (await load()).units.find((item) => item.id === unit);
        if (now && now.sentTestId !== sent) {
          setBusy(null);   // finished meanwhile, and the list already says so
          return;
        }
        if (now && now.answered > 0) {
          setAsking(unit);
          setBusy(null);
          return;
        }
        await api(`${base}/${encodeURIComponent(sent)}/take-back`, { method: "POST" });
      }
      setAsking(null);
      await load();
    } catch (caught) {
      setError({ unit, text: errorMessage(caught) });
      await load().catch(() => undefined);   // the child may have just finished it
    }
    setBusy(null);
  }

  if (test) return <OneTest key={test} kidId={kidId} testId={test} onBack={() => onTest(null)} onSkill={onSkill} onGames={onGames} />;
  if (!data)
    return (
      <>
        <FormError message={error?.text ?? null} />
        {error ? null : <p className="dashboard-loading" role="status">Gathering the little details…</p>}
      </>
    );
  const { name } = data;
  const full = data.waiting >= data.mostWaiting;
  return (
    <>
      <section className="portal-hero portal-hero-forest">
        <div>
          <h1>Practice tests</h1>
          <p>Send {name} 10 puzzles on any unit.{data.ownGrade ? "" : " Practice tests go up to grade 7 for now."}</p>
        </div>
      </section>
      <section className="px-panel">
        <label className="px-grade-pick">
          Units in{" "}
          <select value={data.grade} onChange={(event) => setGrade(event.target.value)}>
            {data.grades.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select>
        </label>
        {full ? <p className="px-full-note" role="status">{name} has {data.mostWaiting} tests waiting.</p> : null}
        <ul className="px-unit-list">
          {data.units.map((unit) => (
            <li key={unit.id}>
              <div>
                <h3>{unit.name}</h3>
                <p>{unit.topics.join(", ")}</p>
              </div>
              {unit.sentTestId && asking === unit.id ? null : unit.sentTestId ? (
                <span className="px-sent">{unit.answered > 0 ? `${name} has done ${unit.answered} of 10.` : "Sent. Not started yet."}{" "}
                  <button type="button" disabled={busy !== null} aria-label={`Take back ${unit.name}`} onClick={() => void act(unit.id, unit.sentTestId)}>Take back</button>
                </span>
              ) : (
                <button type="button" className="button primary" disabled={busy !== null || full} aria-label={`Send ${unit.name}`} onClick={() => void act(unit.id, null)}>
                  {busy === unit.id ? "Sending…" : "Send"}
                </button>
              )}
              {unit.sentTestId && asking === unit.id ? (
                <div ref={intoView} className="delete-confirmation px-take-back" role="alertdialog" aria-label={`Take back ${unit.name}`}>
                  <p>{name} has already done {unit.answered} of 10. If you take it back, those answers won’t count. Take it back anyway?</p>
                  <div className="form-actions">
                    <button type="button" className="button danger" disabled={busy !== null} onClick={() => void act(unit.id, unit.sentTestId, true)}>
                      {busy === unit.id ? "Taking it back…" : "Yes, take it back"}
                    </button>
                    <button type="button" className="text-button" disabled={busy !== null} onClick={() => setAsking(null)}>Let {name} finish</button>
                  </div>
                </div>
              ) : null}
              {error?.unit === unit.id ? <FormError message={error.text} /> : null}
            </li>
          ))}
        </ul>
      </section>
      <section className="px-panel">
        <h2>Finished</h2>
        {data.finished.length ? (
          <ul className="px-finished">
            {data.finished.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => onTest(item.id)}>
                  <span>
                    <strong>{item.title}</strong>
                    <small>{testDay(item.finishedAt)}. {item.sentByParent ? "You sent this." : `${name} picked this.`}</small>
                  </span>
                  <b>{item.score} of {item.total}</b>
                </button>
              </li>
            ))}
          </ul>
        ) : <p>{name} hasn’t taken a practice test yet.</p>}
        <ShowMore shown={data.finished.length} total={data.finishedTotal} what="tests" onMore={() => setLimit(limit + 50)} />
      </section>
    </>
  );
}
