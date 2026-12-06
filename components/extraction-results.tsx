import {
  AlertCircle,
  ArrowDownToLine,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  LoaderCircle,
  RotateCcw,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import type {
  Extraction,
  Problem,
  SharedContext,
  TextField,
} from "@/lib/extraction";

function Transcription({
  value,
  fallback = "Unreadable text",
}: {
  value: TextField;
  fallback?: string;
}) {
  return (
    <span className="transcription">
      {value.text ?? <span className="unreadable">{fallback}</span>}
      {value.uncertain && (
        <span className="uncertainty">
          <AlertCircle size={12} aria-hidden="true" /> Partly unreadable
        </span>
      )}
    </span>
  );
}

function ContextCard({ context }: { context: SharedContext }) {
  return (
    <details className="context-card" id={`context-${context.id}`} open>
      <summary>
        <span>
          <FileText size={17} aria-hidden="true" />
          {context.title.text !== null || context.title.uncertain ? (
            <Transcription
              value={context.title}
              fallback={`Shared ${context.type}`}
            />
          ) : (
            `Shared ${context.type}`
          )}
        </span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div className="context-content">
        <Transcription value={context.content} />
      </div>
    </details>
  );
}

// Sidekick's check of one answer. correctness is null while the check is still running.
export interface AnswerCheck {
  correctness: "correct" | "incorrect" | "ungraded" | null;
  // For a parent: why an answer could not be checked automatically.
  note?: string;
  teacherConflict?: boolean;
}

function answerStatus(check: AnswerCheck | undefined, checking: boolean) {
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
  contexts,
  check,
  checking,
}: {
  problem: Problem;
  index: number;
  contexts: SharedContext[];
  check?: AnswerCheck;
  checking: boolean;
}) {
  const work = problem.student_work;
  // Only a written answer gets a verdict; blank and unreadable work say so instead.
  const status =
    work.status === "answered"
      ? answerStatus(check, checking)
      : work.status === "blank"
        ? { key: "blank", label: "Blank response", icon: null }
        : { key: "unclear", label: "Unclear response", icon: null };
  return (
    <article
      className="problem-card"
      aria-label={`Problem ${problem.label.text ?? index + 1}`}
    >
      <div className="problem-heading">
        <h3>
          <span className="problem-number">{index + 1}</span>Problem{" "}
          <Transcription
            value={problem.label}
            fallback={`${index + 1} · label unreadable`}
          />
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
                See {context?.title.text || "shared context"} ↗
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
        <p className="eyebrow">YOUR WORK</p>
        {work.steps.length > 0 && (
          <ol className="work-steps" aria-label="Written steps in order">
            {work.steps.map((step, i) => (
              <li key={i}>
                <Transcription value={step} />
              </li>
            ))}
          </ol>
        )}
        {work.status === "blank" ? (
          <p className="blank-note">No written response visible.</p>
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
                Some writing couldn’t be read. Legible text is kept above.
              </p>
            )}
            {work.status === "answered" &&
              work.steps.length === 0 &&
              work.final_answer.text === null &&
              work.selected_choice.text === null && (
                <p className="blank-note">
                  A response is visible, but its text couldn’t be read.
                </p>
              )}
          </>
        )}
        {work.status === "answered" &&
          check?.correctness === "ungraded" &&
          check.note && <p className="check-note">{check.note}</p>}
        {check?.teacherConflict && (
          <p className="teacher-suggestion">
            A visible teacher mark disagrees with the automatic check. Please
            review this problem; it is excluded from assessment evidence.
          </p>
        )}
      </div>
    </article>
  );
}

function downloadJSON(result: Extraction) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(result, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "sidekick-worksheet.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExtractionResults({
  result,
  onReset,
  next,
  checks,
  checking = false,
  compact = false,
  resetLabel = "Read more work",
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
}) {
  // Checks that do not line up one to one with the problems are never shown.
  const verdicts =
    checks && checks.length === result.problems.length ? checks : undefined;
  const worksheet = result.worksheet;
  const subject = { math: "Math", ela: "ELA", unknown: "Subject unknown" }[
    worksheet.subject
  ];
  const unclear = result.problems.filter(
    (p) => p.student_work.status === "unclear",
  ).length;
  return (
    <div className={compact ? "results results-compact" : "results"}>
      {!compact && (
        <div className="results-intro">
          <div className="success-icon">
            <Check size={24} aria-hidden="true" />
          </div>
          <p className="eyebrow">ONE PAGE, A LITTLE CLEARER</p>
          <h1 tabIndex={-1} id="results-title">
            Here’s your work.
          </h1>
          <p>Questions and your work, just as they appear on the page.</p>
        </div>
      )}
      {next}
      {result.source === "fixture" && (
        <p className="demo-notice">
          Demo mode: these results were written ahead of time for this test page.
        </p>
      )}
      <section className="worksheet-summary" aria-label="Work details">
        <div className="worksheet-tags">
          <span className="subject-tag">
            {subject}
            {worksheet.subject_uncertain
              ? " · uncertain"
              : worksheet.subject !== "unknown"
                ? " · detected"
                : ""}
          </span>
          {(worksheet.printed_grade.text !== null ||
            worksheet.printed_grade.uncertain) && (
            <span className="grade-tag">
              <Transcription
                value={worksheet.printed_grade}
                fallback="Grade unreadable"
              />
            </span>
          )}
        </div>
        <h2>
          <Transcription value={worksheet.title} fallback="Untitled work" />
        </h2>
        <p className="problem-count">
          {result.problems.length} problems
          {unclear > 0 && ` · ${unclear} with unclear writing`}
        </p>
        {worksheet.directions.length > 0 && (
          <div className="directions">
            <p className="eyebrow">DIRECTIONS</p>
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
        {result.problems.map((problem, i) => (
          <ProblemCard
            key={problem.id}
            problem={problem}
            index={i}
            contexts={worksheet.shared_context}
            check={verdicts?.[i]}
            checking={checking}
          />
        ))}
      </div>
      <p className="results-footnote">
        Sidekick checks the answers it can work out on its own. A grown-up can
        look at any answer marked Not checked.
      </p>
      <div className="results-actions">
        <button className="button primary" onClick={onReset}>
          {compact ? (
            <ChevronUp size={18} aria-hidden="true" />
          ) : (
            <RotateCcw size={18} aria-hidden="true" />
          )}
          {resetLabel}
        </button>
        <button className="text-button" onClick={() => downloadJSON(result)}>
          <ArrowDownToLine size={17} aria-hidden="true" />
          Download JSON
        </button>
      </div>
    </div>
  );
}
