"use client";

import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  LoaderCircle,
  RotateCcw,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type {
  Extraction,
  Problem,
  SharedContext,
  TextField,
} from "@/lib/extraction";
import type { StepMark, WorkReached } from "@/lib/learning-types";

/** Words from the page, tidied for a family: a gap the reader marked is shown as a gap, and a drawing it described in
 * square brackets says it is a drawing. */
export function pageWords(text: string): string {
  const drawn = /^\s*\[(?!unreadable\])([^[\]]+)\]\s*$/i.exec(text);
  if (drawn) return `Drawing: ${drawn[1].trim()}`;
  return text.replace(/\s*\[unreadable\]\s*/gi, " … ").replace(/\s+([.,;:?!])/g, "$1").trim();
}

/** Whether the first problem on the page may have been under the strip that is covered before anything reads it: it could not
 * be read, or the numbers start at 2, 3 or 4. The photo is never blamed for something that was covered. */
export function topMayBeCovered(result: Extraction): boolean {
  const first = result.problems[0];
  if (result.source !== "live" || !first) return false;
  const number = Number(/^\D*(\d+)/.exec(first.label.text ?? "")?.[1] ?? 1);
  return first.question.text === null || first.question.uncertain || (number > 1 && number < 5);
}
const TOP_COVERED = "Is a problem missing at the top? We cover the top edge of a photo before we read it, in case a name is there. Take it again with a little space above problem 1.";

function Transcription({
  value,
  fallback = "We couldn’t read this part",
}: {
  value: TextField;
  fallback?: string;
}) {
  return (
    <span className="transcription">
      {value.text === null ? <span className="unreadable">{fallback}</span> : pageWords(value.text)}
      {value.uncertain && (
        <span className="uncertainty">
          <AlertCircle size={12} aria-hidden="true" /> Hard to see
        </span>
      )}
    </span>
  );
}

const CONTEXT: Record<SharedContext["type"], string> = { passage: "Passage", table: "Table", diagram: "Picture", example: "Example from the page", other: "From the page" };

/** A table from the page as rows of cells, or null when the text is not one. The reader writes a row as "Flour | 3/4 cup". */
export function tableRows(text: string | null): string[][] | null {
  const lines = (text ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2 || !lines.every((line) => line.includes("|"))) return null;
  const rows = lines
    .map((line) => line.replace(/^\||\|$/g, "").split("|").map((cell) => pageWords(cell)))
    .filter((cells) => !cells.every((cell) => /^:?-*:?$/.test(cell)));
  return rows.length > 1 && rows.every((cells) => cells.length === rows[0].length) ? rows : null;
}

function ContextCard({ context }: { context: SharedContext }) {
  const rows = context.content.uncertain ? null : tableRows(context.content.text);
  return (
    <details className="context-card" id={`context-${context.id}`} open>
      <summary>
        <span>
          <FileText size={17} aria-hidden="true" />
          {context.title.text !== null || context.title.uncertain ? (
            <Transcription
              value={context.title}
              fallback={CONTEXT[context.type]}
            />
          ) : (
            CONTEXT[context.type]
          )}
        </span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div className="context-content">
        {rows ? (
          <table className="context-table">
            <thead>
              <tr>{rows[0].map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr>
            </thead>
            <tbody>
              {rows.slice(1).map((cells, row) => (
                <tr key={row}>{cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Transcription value={context.content} />
        )}
      </div>
    </details>
  );
}

// What Sidekick saw in the work behind one answer.
export interface WorkSummary {
  // How far along a right path the work goes.
  reached: WorkReached;
  // One mark for each written step, in order. Shown only when there is exactly one for each step.
  steps: StepMark[];
  // For a parent only: the first place the work goes off, Sidekick's own answer, and whether exact math decided.
  slip?: string | null;
  ownAnswer?: string | null;
  exact?: boolean;
}

// Sidekick's check of one answer. correctness is null while the check is still running.
export interface AnswerCheck {
  correctness: "correct" | "incorrect" | "ungraded" | null;
  work?: WorkSummary | null;
}

const REACHED: Record<WorkReached, { blocks: number; kid: string; parent: string }> = {
  finished: { blocks: 4, kid: "All the way there", parent: "All the way to a right answer" },
  most: { blocks: 3, kid: "Almost there", parent: "Right method, off at the last step or in how the answer is written" },
  some: { blocks: 2, kid: "Partway there", parent: "Started on a right path, then stopped or went off" },
  start: { blocks: 1, kid: "Off to a start", parent: "Only the first move is right" },
  none: { blocks: 0, kid: "", parent: "Nothing written leads toward a right answer" },
};

// The written steps in order, each with Sidekick's mark when there is one for every step.
function WorkSteps({ steps, marks, kid = false }: { steps: TextField[]; marks?: StepMark[]; kid?: boolean }) {
  const lined = marks && marks.length === steps.length ? marks : undefined;
  const firstOff = lined ? lined.indexOf("off") : -1;
  return (
    <ol className="work-steps" aria-label="Written steps in order">
      {steps.map((step, i) => (
        <li key={i}>
          <span className="step-text">
            <Transcription value={step} />
          </span>
          {lined?.[i] === "ok" && (
            <span className="step-mark step-mark-ok" role="img" aria-label="This step works">
              <Check size={13} aria-hidden="true" />
            </span>
          )}
          {i === firstOff && (
            <span className="step-mark step-mark-off">{kid ? "Look again here" : "Goes off here"}</span>
          )}
        </li>
      ))}
    </ol>
  );
}

// Four blocks, filled as far as the work got.
function WorkProgress({ reached, kid = false }: { reached: WorkReached; kid?: boolean }) {
  const level = REACHED[reached];
  if (!level || (kid && level.blocks === 0)) return null;
  return (
    <div className="work-progress">
      <p className="eyebrow">{kid ? "How far you got" : "How far the work got"}</p>
      <div className="work-progress-row">
        <span className="work-progress-blocks" role="img" aria-label={`${level.blocks} of 4 steps of the way`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={i < level.blocks ? "on" : undefined} />
          ))}
        </span>
        <strong>{kid ? level.kid : level.parent}</strong>
      </div>
    </div>
  );
}

/** Whether the child's answer itself was hard to read. Such an answer is never marked wrong. With nothing written and nothing
 * chosen the answer is a drawing, which is kept as a step (the same rule as _in_doubt in backend/gap/homework.py). */
const answerInDoubt = (work: Problem["student_work"]) =>
  work.final_answer.uncertain || work.selected_choice.uncertain ||
  (!work.final_answer.text && !work.selected_choice.text && work.steps.some((step) => step.uncertain));

const HARD_TO_READ = { key: "unclear", label: "Hard to read", icon: null };

function answerStatus(check: AnswerCheck | undefined, checking: boolean, inDoubt = false) {
  if (check?.correctness === "ungraded" && inDoubt) return HARD_TO_READ;
  if (check?.correctness === "correct")
    return { key: "correct", label: "Correct", icon: <Check size={13} aria-hidden="true" /> };
  if (check?.correctness === "incorrect")
    return { key: "incorrect", label: "Not correct", icon: <X size={13} aria-hidden="true" /> };
  if (!check?.correctness && checking)
    return {
      key: "checking",
      label: "Checking…",
      icon: <LoaderCircle className="spinner" size={13} aria-hidden="true" />,
    };
  return { key: "unchecked", label: "Not checked", icon: null };
}

function ProblemCard({
  problem,
  index,
  label,
  contexts,
  check,
  checking,
}: {
  problem: Problem;
  index: number;
  // The problem's number as the tiles show it: printed, with lettered parts.
  label: string;
  contexts: SharedContext[];
  check?: AnswerCheck;
  checking: boolean;
}) {
  const work = problem.student_work;
  // Only a written answer gets a verdict; blank and unreadable work say so instead.
  const status =
    work.status === "answered"
      ? answerStatus(check, checking, answerInDoubt(work))
      : work.status === "blank"
        ? { key: "blank", label: "Blank", icon: null }
        : HARD_TO_READ;
  // Marks on the steps and how far the work got are shown only beside a verdict.
  const graded = check?.correctness === "correct" || check?.correctness === "incorrect";
  return (
    <article
      className="problem-card"
      aria-label={`Problem ${label}`}
    >
      <div className="problem-heading">
        <h3>
          <span className="problem-number">{index + 1}</span>Problem{" "}
          <Transcription value={{ ...problem.label, text: label }} />
        </h3>
        <span className={`status status-${status.key}`}>
          {status.icon}
          {status.label}
        </span>
      </div>
      <div className="problem-question">
        <Transcription value={problem.question} />
      </div>
      {problem.context_refs.length > 0 && (
        <div className="context-refs">
          {problem.context_refs.map((ref) => {
            const context = contexts.find((item) => item.id === ref);
            return (
              <a key={ref} href={`#context-${ref}`}>
                See {context?.title.text ? pageWords(context.title.text) : "the passage or picture"} ↗
              </a>
            );
          })}
        </div>
      )}
      {problem.answer_choices.length > 0 && (
        <ul className="answer-choices" aria-label="Answer choices">
          {problem.answer_choices.map((choice, i) => (
            <li key={i}>
              <strong>
                <Transcription value={choice.label} fallback="?" />
              </strong>
              <Transcription value={choice.text} />
            </li>
          ))}
        </ul>
      )}
      <div className="student-work">
        <p className="eyebrow">The work</p>
        {work.steps.length > 0 && (
          <WorkSteps steps={work.steps} marks={graded ? check?.work?.steps : undefined} />
        )}
        {work.status === "blank" ? (
          <p className="blank-note">Nothing written here.</p>
        ) : (
          <>
            {(work.final_answer.text !== null ||
              work.final_answer.uncertain) && (
              <p className="answer-line">
                <span>Written answer</span>
                <strong>
                  <Transcription value={work.final_answer} />
                </strong>
              </p>
            )}
            {(work.selected_choice.text !== null ||
              work.selected_choice.uncertain) && (
              <p className="answer-line">
                <span>Selected choice</span>
                <strong>
                  <Transcription value={work.selected_choice} />
                </strong>
              </p>
            )}
            {work.status === "unclear" && (
              <p className="unclear-note">
                <AlertCircle size={16} aria-hidden="true" />
                Some of this writing was hard to read. What we could read is above.
              </p>
            )}
            {work.status === "answered" &&
              work.steps.length === 0 &&
              work.final_answer.text === null &&
              work.selected_choice.text === null && (
                <p className="blank-note">
                  {graded ? "Sidekick checked this one on the page itself." : "There is an answer here, but we couldn’t read it."}
                </p>
              )}
          </>
        )}
        {work.status === "answered" && check?.work && (
          <div className="work-review">
            {graded && <WorkProgress reached={check.work.reached} />}
            {graded && check.work.slip && (
              <p className="work-review-line">
                <span>Where it went off</span>
                {check.work.slip}
              </p>
            )}
            {check.work.ownAnswer && (
              <p className="work-review-line">
                <span>Sidekick’s answer</span>
                {check.work.ownAnswer}
              </p>
            )}
            {graded && (
              <p className="work-review-how">
                {check.work.exact
                  ? "Checked with exact math, then compared with the written steps."
                  : "Checked by working the problem out and comparing it with the written work."}
              </p>
            )}
          </div>
        )}
        {work.status === "answered" && check?.correctness === "ungraded" && (
          <p className="check-note">
            {answerInDoubt(work)
              ? "This answer was hard to read, so it wasn’t marked. A clearer photo helps."
              : "Sidekick wasn’t sure about this one, so it didn’t guess. Take a quick look at it together."}
          </p>
        )}
      </div>
    </article>
  );
}

// What the child sees above and on the problem tiles is trimmed to what helps them find their place on the page.
// The reading itself keeps everything it found; these only choose what is worth showing.

/** The number on each tile, taken from how the page numbers its problems: "3", "3a", "4(a)".
 * - "2 a", "2. a" and "14 (b)" are read as 2a and 14(b).
 * - A label that is missing, or came out as words, belongs to the problem before it, as another part of it.
 * - A number used more than once gets a letter for each use, in page order: three sums under one 2 become 2a, 2b,
 *   2c, and an answer line for problem 10 that sits on another page becomes 10a beside problem 10's 10b.
 * - Only a page that numbers its sections over again (many numbers coming back, such as 1 to 5 and then 1 to 5
 *   again), or where most labels could not be read, is counted 1, 2, 3 in page order instead. */
export function tileLabels(problems: Problem[]): string[] {
  const counted = () => problems.map((_, i) => String(i + 1));
  const cleaned = problems.map((problem) => {
    let label = (problem.label.text ?? "")
      .trim()
      .replace(/^(problem|question|number|no\.?|#)\s*/i, "")
      .replace(/[\s.:,;-]+$/, "")
      .replace(/^(\d+)[\s.]+(?=[a-z(])/i, "$1")
      .replace(/\s+/g, "");
    // "1)" is a 1; "4(a)" keeps its bracket.
    if (label.endsWith(")") && !label.includes("(")) label = label.slice(0, -1);
    return /^[0-9A-Za-z()]{1,6}$/.test(label) ? label : null;
  });
  if (cleaned.filter((label) => label === null).length * 2 > cleaned.length) return counted();
  const filled = cleaned.map((label, i) => label ?? cleaned.slice(0, i).reverse().find((before) => before !== null) ?? String(i + 1));
  const key = (label: string) => label.toLowerCase();
  // How often a number comes back after something else came between: once or twice is a problem continued
  // elsewhere; a third of the page or more is numbering that starts over.
  const seen = new Set<string>();
  let comebacks = 0;
  filled.forEach((label, i) => {
    if (seen.has(key(label)) && key(filled[i - 1]) !== key(label)) comebacks += 1;
    seen.add(key(label));
  });
  if (comebacks * 3 > seen.size) return counted();
  const uses = new Map<string, number>();
  filled.forEach((label) => uses.set(key(label), (uses.get(key(label)) ?? 0) + 1));
  const used = new Map<string, number>();
  const labels = filled.map((label) => {
    if ((uses.get(key(label)) ?? 0) < 2) return label;
    const nth = used.get(key(label)) ?? 0;
    used.set(key(label), nth + 1);
    return `${label}${String.fromCharCode(97 + Math.min(nth, 25))}`;
  });
  return new Set(labels.map(key)).size === labels.length ? labels : counted();
}

/** The order to show problems in: by their printed number when every label starts with one, so a PDF whose pages
 * were scanned out of order still reads 1, 2, 3. Otherwise page order. Parts of one problem stay together. */
export function tileOrder(labels: string[]): number[] {
  const order = labels.map((_, i) => i);
  const numbers = labels.map((label) => /^(\d+)/.exec(label)?.[1]);
  if (numbers.some((number) => number === undefined)) return order;
  return order.sort((a, b) => Number(numbers[a]) - Number(numbers[b]) || a - b);
}

/** A printed grade is shown only when it is a school grade. A score such as "67%" written beside the word
 * "Grade" is not one. */
export function gradeLevel(text: string | null | undefined): string | null {
  const grade = (text ?? "").trim().replace(/^grade\s*/i, "").replace(/(st|nd|rd|th)(\s+grade)?$/i, "").trim();
  if (/^(k|kindergarten)$/i.test(grade)) return "K";
  return /^(1[0-2]|[1-9])$/.test(grade) ? grade : null;
}

/** The page's own directions, when there are any worth a line: short, for the whole page, and not already part
 * of a problem. Learning targets ("I can ..."), standards codes, and instructions that belong to one numbered
 * problem are left out, and a long block is not shown at all. */
export function pageDirections(directions: TextField[], problems: Problem[]): TextField[] {
  const questions = problems.map((problem) => (problem.question.text ?? "").toLowerCase());
  const kept = directions.filter((direction) => {
    const text = (direction.text ?? "").trim();
    if (!text) return false;
    if (/^\(?\d+[.)]\s/.test(text)) return false; // belongs to one numbered problem
    if (/\bI can\b/.test(text)) return false; // a learning target
    if (/\(?\b(\d{1,2}|K)\.[A-Z]{1,5}\.[A-Z0-9]/.test(text) || /\b[A-Z]{2,6}\.\d+\.\d/.test(text)) return false; // a standards code
    if (/^(name|date|score|class|period|teacher)\b/i.test(text)) return false;
    return !questions.some((question) => question.includes(text.toLowerCase()));
  });
  const length = kept.reduce((total, direction) => total + (direction.text ?? "").length, 0);
  return length <= 160 ? kept.slice(0, 3) : [];
}

function kidProblemStatus(problem: Problem, check: AnswerCheck | undefined, checking: boolean) {
  if (problem.student_work.status === "blank")
    return { key: "blank", label: "Blank", icon: null };
  if (problem.student_work.status === "unclear") return HARD_TO_READ;
  return answerStatus(check, checking, answerInDoubt(problem.student_work));
}

/** Marked the way a teacher would, in pen: a tick beside a right answer, a ring around one to look at again.
    The words beside it say the same thing. */
function PenMark({ status }: { status: string }) {
  if (status === "correct")
    return <svg className="pen-tick" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 12l5.5 5.5L19 5" /></svg>;
  if (status !== "incorrect") return null;
  return (
    <svg className="pen-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path vectorEffect="non-scaling-stroke" d="M58 5C22 2 3 24 5 52s26 46 50 43 43-22 40-49S70 0 34 12" />
    </svg>
  );
}

function KidProblemDetail({
  problem,
  label,
  contexts,
  check,
  checking,
}: {
  problem: Problem;
  label: string;
  contexts: SharedContext[];
  check?: AnswerCheck;
  checking: boolean;
}) {
  const work = problem.student_work;
  const status = kidProblemStatus(problem, check, checking);
  const hasAnswer = work.final_answer.text !== null || work.final_answer.uncertain;
  const hasChoice = work.selected_choice.text !== null || work.selected_choice.uncertain;
  // Marks on the steps and how far the work got are shown only beside a verdict.
  const graded =
    work.status === "answered" && (check?.correctness === "correct" || check?.correctness === "incorrect");
  return (
    <article
      className="problem-detail"
      id="problem-detail"
      aria-label={`Problem ${label} detail`}
      aria-live="polite"
    >
      <div className="problem-detail-heading">
        <h3>
          Problem <Transcription value={{ ...problem.label, text: label }} />
        </h3>
        <span className={`status status-${status.key}`}>
          {status.icon}
          {status.label}
        </span>
      </div>
      <div className="problem-question">
        <Transcription value={problem.question} />
      </div>
      {problem.context_refs.map((ref) => {
        const context = contexts.find((item) => item.id === ref);
        return context ? <ContextCard key={ref} context={context} /> : (
          <p className="unclear-note" key={ref}>We couldn’t read the passage or picture for this one.</p>
        );
      })}
      {problem.answer_choices.length > 0 && (
        <ul className="answer-choices" aria-label="Answer choices">
          {problem.answer_choices.map((choice, i) => (
            <li key={i}>
              <strong><Transcription value={choice.label} fallback="?" /></strong>
              <Transcription value={choice.text} />
            </li>
          ))}
        </ul>
      )}
      <div className="problem-detail-steps">
        <p className="eyebrow">Your steps</p>
        {work.steps.length > 0 ? (
          <WorkSteps steps={work.steps} marks={graded ? check?.work?.steps : undefined} kid />
        ) : <p className="blank-note">Nothing written here yet.</p>}
      </div>
      {graded && check?.work && <WorkProgress reached={check.work.reached} kid />}
      <div className="problem-detail-answer">
        <p className="eyebrow">Your answer</p>
        {hasAnswer && (
          <p className="answer-line">
            {hasChoice && <span>Written answer</span>}
            <strong><Transcription value={work.final_answer} /><PenMark status={status.key} /></strong>
          </p>
        )}
        {hasChoice && (
          <p className="answer-line">
            <span>Selected choice</span>
            <strong><Transcription value={work.selected_choice} />{hasAnswer ? null : <PenMark status={status.key} />}</strong>
          </p>
        )}
        {!hasAnswer && !hasChoice && (
          <p className="blank-note">
            {work.status === "blank"
              ? "No answer here yet."
              : work.status === "answered" && work.steps.length > 0
                ? "Your answer is in your steps above."
                : graded
                  ? "We checked this one on your page."
                  : "There’s an answer here, but we couldn’t read it."}
          </p>
        )}
      </div>
      {work.status === "unclear" && (
        <p className="unclear-note">
          <AlertCircle size={16} aria-hidden="true" />
          Some of this was hard to read. What we could read is above.
        </p>
      )}
      {work.status === "answered" && check?.correctness === "ungraded" && (
        <p className="check-note">
          {answerInDoubt(work) ? "We couldn’t read this answer well enough to check it." : "We weren’t sure about this one, so we didn’t guess."}
        </p>
      )}
    </article>
  );
}

function KidResults({
  result,
  onReset,
  next,
  verdicts,
  checking,
  resetLabel,
  firstName,
}: {
  result: Extraction;
  onReset: () => void;
  next?: ReactNode;
  verdicts?: AnswerCheck[];
  checking: boolean;
  resetLabel: string;
  firstName?: string;
}) {
  const labels = tileLabels(result.problems);
  const order = tileOrder(labels);
  // Keep the selection while verdicts arrive; a newly read page starts at its first problem.
  const [selection, setSelection] = useState({ page: result, index: -1 });
  const selectedIndex =
    selection.page === result && selection.index >= 0 && selection.index < result.problems.length ? selection.index : order[0] ?? 0;
  const selected = result.problems[selectedIndex];
  // On a phone a page with many problems opens the tapped one below the screen, as if the tap did nothing. Bring it up then.
  function openProblem(index: number) {
    setSelection({ page: result, index });
    requestAnimationFrame(() => {
      const detail = document.getElementById("problem-detail");
      if (!detail || detail.getBoundingClientRect().top < window.innerHeight - 240) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      detail.scrollIntoView({ block: "nearest", behavior: still ? "instant" : "smooth" });
    });
  }
  const worksheet = result.worksheet;
  const subject = { math: "Math", ela: "Reading and writing", unknown: null }[worksheet.subject];
  const printedGrade = gradeLevel(worksheet.printed_grade.text);
  const hasGrade = !!printedGrade;
  const directions = pageDirections(worksheet.directions, result.problems);
  const title = worksheet.title.text?.replace(/\s+/g, " ").trim() || null;
  const statuses = result.problems.map((problem, i) => kidProblemStatus(problem, verdicts?.[i], checking));
  const legend = ["correct", "incorrect", "checking", "unchecked", "unclear", "blank"].flatMap((key) => {
    const matching = statuses.filter((status) => status.key === key);
    return matching.length ? [`${matching[0].label} ${matching.length}`] : [];
  });
  const unreferencedContexts = worksheet.shared_context.filter(
    (context) => !result.problems.some((problem) => problem.context_refs.includes(context.id)),
  );

  return (
    <div className="results results-kid">
      <section className="results-intro kid-results-hero" aria-labelledby="results-title">
        <h1 id="results-title" tabIndex={-1}>
          {firstName?.trim() ? `Nice work, ${firstName.trim()}.` : "Nice work!"}
        </h1>
      </section>
      {/* The lesson and the game sit together: beside the page, or above it on a phone. */}
      <div className="kid-results-next">{next}</div>
      {result.source === "fixture" && (
        <p className="demo-notice">
          Demo mode: these results were written ahead of time for this test page.
        </p>
      )}
      <section className="kid-results-page" aria-labelledby="your-page-title">
        <div className="kid-results-paper lined-paper">
        <div className="kid-results-page-heading">
          <div>
            <h2 id="your-page-title" className={title && title.length > 36 ? "kid-results-title-long" : undefined}><Transcription value={{ ...worksheet.title, text: title }} fallback="Your page" /></h2>
            <p className="kid-results-metadata">
              {(subject || hasGrade) && (
                <span>
                  {subject}
                  {subject && hasGrade && " · "}
                  {hasGrade && <>Grade <Transcription value={{ ...worksheet.printed_grade, text: printedGrade ?? null }} /></>}
                </span>
              )}
              <span>{result.problems.length} {result.problems.length === 1 ? "problem" : "problems"}</span>
            </p>
            {directions.length > 0 && (
              <p className="kid-results-directions">
                {directions.map((direction, i) => (
                  <span key={i}>{i > 0 && " "}<Transcription value={direction} /></span>
                ))}
              </p>
            )}
          </div>
          <p className="kid-results-tile-hint">Tap a number to see what we read.</p>
        </div>
        {topMayBeCovered(result) && <p className="kid-results-top-note">{TOP_COVERED}</p>}
        {unreferencedContexts.map((context) => <ContextCard key={context.id} context={context} />)}
        <div className="problem-tile-grid" role="group" aria-label="Problems on your page">
          {order.map((i) => result.problems[i]).map((problem, position) => { const i = order[position]; return (
            <button
              key={problem.id}
              type="button"
              className={`problem-tile problem-tile-${statuses[i].key}`}
              aria-pressed={selectedIndex === i}
              aria-label={`Problem ${labels[i]}, ${statuses[i].label}`}
              aria-controls="problem-detail"
              onClick={() => openProblem(i)}
            >
              <span className="problem-tile-number">{labels[i]}{statuses[i].key === "incorrect" ? <PenMark status="incorrect" /> : null}</span>
              <span className="problem-tile-status">{statuses[i].key === "incorrect" ? null : statuses[i].icon}<span>{statuses[i].label}</span></span>
            </button>
          ); })}
        </div>
        {legend.length > 0 && <p className="problem-tile-legend" aria-label="Page answer summary">{legend.join(" · ")}</p>}
        {selected ? (
          <KidProblemDetail
            problem={selected}
            label={labels[selectedIndex]}
            contexts={worksheet.shared_context}
            check={verdicts?.[selectedIndex]}
            checking={checking}
          />
        ) : <p>No problems could be read on this page.</p>}
        </div>
      </section>
      <footer className="kid-results-footer">
        <button className="button primary" onClick={onReset}>
          <RotateCcw size={20} aria-hidden="true" />{resetLabel}
        </button>
      </footer>
    </div>
  );
}

export function ExtractionResults({
  result,
  onReset,
  next,
  checks,
  checking = false,
  compact = false,
  resetLabel = compact ? "Read more work" : "Upload more work",
  firstName,
}: {
  result: Extraction;
  onReset: () => void;
  // What the child can do next with this work: the game card.
  next?: ReactNode;
  // Sidekick's check of each answer, in page order.
  checks?: AnswerCheck[];
  // True while checks are still coming in.
  checking?: boolean;
  // Leave out the large greeting, for a parent looking back at saved work.
  compact?: boolean;
  resetLabel?: string;
  firstName?: string;
}) {
  // Checks that do not line up one to one with the problems are never shown.
  const verdicts =
    checks && checks.length === result.problems.length ? checks : undefined;
  const worksheet = result.worksheet;
  const subject = { math: "Math", ela: "Reading and writing", unknown: null }[
    worksheet.subject
  ];
  const grade = gradeLevel(worksheet.printed_grade.text);
  const parentLabels = tileLabels(result.problems);
  const unclear = result.problems.filter(
    (p) => p.student_work.status === "unclear",
  ).length;
  if (!compact) {
    return <KidResults result={result} onReset={onReset} next={next} verdicts={verdicts} checking={checking} resetLabel={resetLabel} firstName={firstName} />;
  }
  return (
    <div className="results results-compact">
      {next}
      {result.source === "fixture" && (
        <p className="demo-notice">
          Demo mode: these results were written ahead of time for this test page.
        </p>
      )}
      <section className="worksheet-summary" aria-label="Work details">
        <div className="worksheet-tags">
          {subject && <span className="subject-tag">{subject}</span>}
          {grade && <span className="grade-tag">{grade === "K" ? "Kindergarten" : `Grade ${grade}`}</span>}
        </div>
        <h2>
          <Transcription value={worksheet.title} fallback="Schoolwork" />
        </h2>
        <p className="problem-count">
          {result.problems.length} {result.problems.length === 1 ? "problem" : "problems"}
          {unclear > 0 && ` · ${unclear} hard to read`}
        </p>
        {topMayBeCovered(result) && <p>{TOP_COVERED}</p>}
        {worksheet.directions.length > 0 && (
          <div className="directions">
            <p className="eyebrow">Directions</p>
            {worksheet.directions.map((d, i) => (
              <p key={i}>
                <Transcription value={d} />
              </p>
            ))}
          </div>
        )}
      </section>
      {worksheet.shared_context.map((context) => (
        <ContextCard key={context.id} context={context} />
      ))}
      <div className="problem-list">
        {tileOrder(parentLabels).map((i, position) => (
          <ProblemCard
            key={result.problems[i].id}
            problem={result.problems[i]}
            index={position}
            label={parentLabels[i]}
            contexts={worksheet.shared_context}
            check={verdicts?.[i]}
            checking={checking}
          />
        ))}
      </div>
      <div className="results-actions">
        <button className="button primary" onClick={onReset}>
          {compact ? (
            <ChevronUp size={18} aria-hidden="true" />
          ) : (
            <RotateCcw size={18} aria-hidden="true" />
          )}
          {resetLabel}
        </button>
      </div>
    </div>
  );
}
