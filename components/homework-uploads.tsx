"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, apiFetch, errorMessage } from "@/lib/account-api";
import type { UploadRecord } from "@/lib/learning-types";
import { normalizeUploadFile, WORK_ACCEPT } from "@/lib/upload-files";
import { FormError } from "./account-ui";
import { ExtractionResults } from "./extraction-results";
import { UploadMade } from "./upload-made";

const STATES: Record<string, string> = {
  completed: "read",
  processing: "reading now",
  pending: "waiting to be read",
  failed: "could not be read",
};
function uploadedAt(seconds?: number) {
  if (!seconds) return "Uploaded work";
  return new Date(seconds * 1000).toLocaleString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
function pageCount(item: UploadRecord) {
  const pages = item.pageCount ?? item.pages ?? 0;
  return `${pages} ${pages === 1 ? "page" : "pages"}`;
}
// How many uploads show before "Show older uploads".
const RECENT = 5;
// One line a parent can read at a glance: 4 correct · 1 not correct · 3 not checked.
function checkSummary(answers: UploadRecord["answers"], checking: boolean) {
  if (!answers?.length) return null;
  const count = (wanted: NonNullable<UploadRecord["answers"]>[number]) =>
    answers.filter((value) => value === wanted).length;
  const pending = count(null);
  return [
    [count("correct"), "correct"],
    [count("incorrect"), "not correct"],
    [count("ungraded") + (checking ? 0 : pending), "not checked"],
    [checking ? pending : 0, "still being checked"],
  ]
    .filter(([total]) => Number(total) > 0)
    .map(([total, label]) => `${total} ${label}`)
    .join(" · ");
}

export function HomeworkUploads({
  kidId,
  onChange,
}: {
  kidId: string;
  // Called whenever the list of uploads is read again, so a page around it can refresh its own numbers.
  onChange?: () => void;
}) {
  const [uploads, setUploads] = useState<UploadRecord[]>([]);
  const [selected, setSelected] = useState<UploadRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const base = `/api/learning/parent/${kidId}/uploads`;
  // Kept in a ref so a new callback from the page never restarts loading.
  const changed = useRef(onChange);
  useEffect(() => {
    changed.current = onChange;
  });
  const selectedId = selected?.id;
  const demoAnalysis =
    selected?.stage === "analysis_pending" &&
    selected?.extraction?.source === "fixture";
  const processing =
    (selected?.state === "pending" || selected?.state === "processing") &&
    !demoAnalysis;
  const load = useCallback(
    async (signal?: AbortSignal) => {
      const result = await api<{ uploads: UploadRecord[] } | UploadRecord[]>(
        `/api/learning/parent/${kidId}/uploads`,
        { signal },
      );
      if (signal?.aborted) return;
      setUploads(Array.isArray(result) ? result : result.uploads);
      changed.current?.();
    },
    [kidId],
  );
  useEffect(() => {
    const c = new AbortController();
    setSelected(null);
    setUploads([]);
    void load(c.signal).catch((e) => {
      if (!c.signal.aborted) setError(errorMessage(e));
    });
    return () => c.abort();
  }, [load]);
  useEffect(() => {
    if (!selectedId || !processing) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const record = await api<UploadRecord>(`${base}/${selectedId}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setSelected(record);
        await load(controller.signal);
        if (record.state === "pending" || record.state === "processing")
          timer = setTimeout(() => void poll(), 1500);
      } catch (caught) {
        if (!controller.signal.aborted) setError(errorMessage(caught));
      }
    }
    timer = setTimeout(() => void poll(), 1000);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [base, selectedId, processing, load]);
  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", normalizeUploadFile(file));
      const response = await apiFetch(base, {
        method: "POST",
        body,
        headers: { "Idempotency-Key": crypto.randomUUID() },
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data.error?.message || "The uploaded work couldn’t be processed.",
        );
      setSelected(data);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function show(id: string) {
    setError(null);
    try {
      setSelected(await api<UploadRecord>(`${base}/${id}`));
    } catch (e) {
      setError(errorMessage(e));
    }
  }
  async function retry(id: string) {
    setBusy(true);
    setError(null);
    try {
      setSelected(
        await api<UploadRecord>(`${base}/${id}/retry`, { method: "POST" }),
      );
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`${base}/${deleting}`, { method: "DELETE" });
      setSelected(null);
      setDeleting(null);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  // The newest uploads show first; older ones wait behind a button so the list stays short.
  const visible = showAll ? uploads : uploads.slice(0, RECENT);
  const summary = selected ? checkSummary(selected.answers, processing) : null;
  const details = selected && (
    <section
      className="homework-details"
      id={`upload-${selected.id}`}
      aria-label="Uploaded work details"
    >
      <h3>Work processing</h3>
      <p role="status" aria-live="polite">
        {selected.state} · {selected.stage}
        {processing ? " · Reading continues in the background…" : ""}
      </p>
      {summary && <p className="homework-check-summary">{summary}</p>}
      {selected.error && (
        <p>
          {typeof selected.error === "string"
            ? selected.error
            : selected.error.message}
        </p>
      )}
      <a
        className="account-link"
        href={`${base}/${selected.id}/file`}
        target="_blank"
        rel="noreferrer"
      >
        Open private original
      </a>
      {selected.state !== "completed" && !demoAnalysis && (
        <button
          className="text-button"
          disabled={busy}
          onClick={() => void retry(selected.id)}
        >
          Retry processing
        </button>
      )}
      {selected.extraction && (
        <ExtractionResults
          result={selected.extraction}
          onReset={() => setSelected(null)}
          resetLabel="Hide work"
          compact
          checks={selected.answers?.map((correctness, i) => {
            const grading = selected.problems?.[i]?.grading;
            return {
              correctness,
              note: grading?.explanation,
              teacherConflict: selected.problems?.[i]?.teacherConflict,
              // A parent sees the whole reading of the work, also when no verdict could be given.
              work: grading?.work
                ? {
                    reached: grading.work.reached,
                    steps: grading.work.step_marks,
                    slip: grading.work.slip,
                    ownAnswer: grading.work.own_answer,
                    exact: grading.source === "deterministic",
                  }
                : null,
            };
          })}
          checking={processing}
        />
      )}
    </section>
  );
  const confirmation = (
    <div
      className="delete-confirmation"
      role="alertdialog"
      aria-label="Delete uploaded work"
    >
      <h3>Delete this upload?</h3>
      <p>
        The private file and its linked work records will be removed. Learning
        states will be recalculated from remaining evidence.
      </p>
      <button
        className="button danger"
        disabled={busy}
        onClick={() => void remove()}
      >
        Confirm delete upload
      </button>
      <button className="text-button" onClick={() => setDeleting(null)}>
        Cancel
      </button>
    </div>
  );
  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <h2>Uploaded work, in order.</h2>
          <p>
            Add a worksheet, quiz, test, or other schoolwork as a photo or PDF.
            Original writing stays separate from grading and skill observations.
          </p>
        </div>
      </div>
      <label className="button secondary upload-file-label">
        {busy ? "Saving work…" : "Upload work"}
        <input
          className="visually-hidden"
          type="file"
          accept={WORK_ACCEPT}
          disabled={busy}
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <FormError message={error} />
      <div className="homework-history">
        {/* Work that was just sent in opens here until the list catches up. */}
        {selected && !uploads.some((item) => item.id === selected.id) && details}
        {visible.map((item) => {
          const open = selected?.id === item.id;
          return (
            <div className="homework-entry" key={item.id}>
              <article>
                <div>
                  <strong>{uploadedAt(item.createdAt)}</strong>
                  <p>
                    {pageCount(item)} · {STATES[item.state] ?? item.state}
                  </p>
                  <UploadMade kidId={kidId} uploadId={item.id} read={item.state === "completed"} />
                </div>
                <button
                  className="text-button"
                  aria-expanded={open}
                  aria-controls={open ? `upload-${item.id}` : undefined}
                  onClick={() =>
                    open ? setSelected(null) : void show(item.id)
                  }
                >
                  {open ? "Hide work" : "View work"}
                </button>
                <button
                  className="text-button"
                  onClick={() => setDeleting(item.id)}
                >
                  Delete upload
                </button>
              </article>
              {deleting === item.id && confirmation}
              {open && details}
            </div>
          );
        })}
      </div>
      {uploads.length > RECENT && (
        <button
          className="text-button homework-more"
          onClick={() => {
            // Closing the older uploads also closes one that was open among them.
            if (
              showAll &&
              selected &&
              !uploads.slice(0, RECENT).some((item) => item.id === selected.id)
            )
              setSelected(null);
            setShowAll(!showAll);
          }}
        >
          {showAll
            ? "Show only the newest uploads"
            : `Show ${uploads.length - RECENT} older ${uploads.length - RECENT === 1 ? "upload" : "uploads"}`}
        </button>
      )}
      {uploads.length === 0 && !busy && (
        <p>No work has been uploaded for this child yet.</p>
      )}
    </section>
  );
}
