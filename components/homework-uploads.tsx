"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, apiFetch, errorMessage, FriendlyError, serverMessage } from "@/lib/account-api";
import type { UploadRecord } from "@/lib/learning-types";
import { normalizeUploadFile, WORK_ACCEPT } from "@/lib/upload-files";
import { FormError, intoView } from "./account-ui";
import { ExtractionResults } from "./extraction-results";
import { ShowMore } from "./show-more";
import { UploadMade } from "./upload-made";

// While something is being read the list looks again often, and slower if it goes on for a while. The rest of the time
// it still looks now and then, for work sent in from another device.
const BUSY_MS = 2500;
const SLOW_MS = 10_000;
const IDLE_MS = 20_000;
/** Where an upload is, in a few words for its row. */
function progress(item: UploadRecord) {
  if (item.state === "completed") return "read";
  if (item.error) return item.working ? "trying again soon" : item.title || item.extraction ? "not finished" : "couldn’t be read";
  if (!item.working) return "read";
  if (item.stage === "analysis" || item.stage === "analysis_pending") return "checking the answers";
  return item.state === "processing" ? "reading now" : "waiting to be read";
}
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
// How many uploads show before "Show older uploads", and how many more each time after that.
const RECENT = 5;
const PAGE = 50;
const ALMOST_FULL = 0.8;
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
  // Every upload of this child's, also those not in the list, and how full the family's space is (0 to 1, or null).
  const [total, setTotal] = useState(0);
  const [space, setSpace] = useState<number | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [selected, setSelected] = useState<UploadRecord | null>(null);
  // `at`: the upload the message is about, so it shows on that row. null is the page itself, "list" its first load.
  const [trouble, setTrouble] = useState<{ at: string | null; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const again = useRef<() => void>(() => undefined);
  const base = `/api/learning/parent/${kidId}/uploads`;
  // Kept in a ref so a new callback from the page never restarts loading.
  const changed = useRef(onChange);
  useEffect(() => {
    changed.current = onChange;
  });
  // Read by the timer below without starting it over.
  const opened = useRef<UploadRecord | null>(null);
  useEffect(() => {
    opened.current = selected;
  });
  const last = useRef("");
  const load = useCallback(
    async (signal?: AbortSignal) => {
      const result = await api<{ uploads: UploadRecord[]; total: number; space: number | null }>(
        `/api/learning/parent/${kidId}/uploads?limit=${limit}`,
        { signal },
      );
      if (signal?.aborted) return result.uploads;
      setUploads(result.uploads);
      setTotal(result.total);
      setSpace(result.space);
      setLoaded(true);
      // The page around the list reads its own numbers again only when something here moved on.
      const seen = JSON.stringify(result.uploads.map((item) => [item.id, item.state, item.stage, item.updatedAt]));
      if (last.current && last.current !== seen) changed.current?.();
      last.current = seen;
      return result.uploads;
    },
    [kidId, limit],
  );
  // Another child's list starts over. More of the same list does not.
  useEffect(() => {
    setSelected(null);
    setUploads([]);
    setLoaded(false);
    setShowAll(false);
    setLimit(PAGE);
    last.current = "";
  }, [kidId]);
  // The list keeps itself up to date: every upload in it, not only the one that is open.
  useEffect(() => {
    const c = new AbortController();
    const started = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    async function look() {
      let next = IDLE_MS;
      try {
        if (document.visibilityState === "visible" || !last.current) {
          const list = await load(c.signal);
          if (c.signal.aborted) return;
          setTrouble((now) => (now?.at === "list" ? null : now));
          const open = opened.current;
          const row = open && list.find((item) => item.id === open.id);
          if (row && (row.state !== open.state || row.stage !== open.stage || row.working)) {
            const record = await api<UploadRecord>(`${base}/${open.id}`, { signal: c.signal });
            if (!c.signal.aborted && opened.current?.id === record.id) setSelected(record);
          }
          if (list.some((item) => item.working))
            next = Date.now() - started < 3 * 60_000 ? BUSY_MS : SLOW_MS;
        }
      } catch (caught) {
        if (c.signal.aborted) return;
        // Only the first look has nothing else to show. After that the list stays, and the next look catches up.
        if (!last.current) setTrouble({ at: "list", text: errorMessage(caught) });
        next = BUSY_MS;
      }
      timer = setTimeout(() => void look(), next);
    }
    again.current = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void look(), BUSY_MS);
    };
    const back = () => {
      if (document.visibilityState === "visible") again.current();
    };
    document.addEventListener("visibilitychange", back);
    void look();
    return () => {
      c.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, [base, load]);
  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setTrouble(null);
    const known = new Set(uploads.map((item) => item.id));
    try {
      const body = new FormData();
      body.append("file", normalizeUploadFile(file));
      const response = await apiFetch(base, {
        method: "POST",
        body,
        headers: { "Idempotency-Key": crypto.randomUUID() },
      });
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new FriendlyError(serverMessage(data, response.status));
      if (!data?.id) throw new TypeError("Not a Sidekick reply");
      setSelected(data);
      await load();
      again.current();
    } catch (e) {
      setTrouble({ at: null, text: errorMessage(e) });
      // The page may have arrived and only the reply got lost. Then it is in the list, and nothing went wrong.
      const list = await load().catch(() => []);
      if (list.some((item) => !known.has(item.id))) {
        setTrouble(null);
        again.current();
      }
    } finally {
      setBusy(false);
    }
  }
  async function show(id: string) {
    setTrouble(null);
    try {
      setSelected(await api<UploadRecord>(`${base}/${id}`));
    } catch (e) {
      setTrouble({ at: id, text: errorMessage(e) });
    }
  }
  async function retry(id: string) {
    setBusy(true);
    setTrouble(null);
    try {
      const record = await api<UploadRecord>(`${base}/${id}/retry`, { method: "POST" });
      if (selected?.id === id) setSelected(record);
      // Shown as being read again at once. The next look at the list has the rest.
      setUploads((list) => list.map((item) => (item.id === id ? { ...item, state: "pending", working: true, error: null } : item)));
      again.current();
    } catch (e) {
      setTrouble({ at: id, text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    setTrouble(null);
    try {
      await api(`${base}/${deleting}`, { method: "DELETE" });
      setSelected(null);
      setDeleting(null);
      await load();
    } catch (e) {
      setTrouble({ at: deleting, text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  }
  // The newest uploads show first; older ones wait behind a button so the list stays short.
  const visible = showAll ? uploads : uploads.slice(0, RECENT);
  const processing = !!selected?.working;
  const summary = selected ? checkSummary(selected.answers, processing) : null;
  const details = selected && (
    <section
      className="homework-details"
      id={`upload-${selected.id}`}
      aria-label="Uploaded work details"
    >
      <h3>What we read</h3>
      {processing && !selected.error && (
        <p role="status" aria-live="polite">
          {selected.extraction ? "Checking the answers now." : "Reading this now."} This page updates by itself.
        </p>
      )}
      {summary && <p className="homework-check-summary">{summary}</p>}
      {selected.sharedMistake && <p className="homework-shared-mistake">{selected.sharedMistake}</p>}
      <a
        className="account-link"
        href={`${base}/${selected.id}/file`}
        target="_blank"
        rel="noreferrer"
      >
        Open the original
      </a>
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
      ref={intoView}
      className="delete-confirmation"
      role="alertdialog"
      aria-label="Delete uploaded work"
    >
      <h3>Delete this upload?</h3>
      <p>
        This deletes the photo or PDF, what Sidekick read, and any lesson made
        from it. The skill map will change too. You can’t undo this.
      </p>
      {trouble && trouble.at === deleting && <FormError message={trouble.text} />}
      <div className="form-actions">
        <button
          className="button danger"
          disabled={busy}
          onClick={() => void remove()}
        >
          {busy ? "Deleting…" : "Yes, delete it"}
        </button>
        <button className="text-button" disabled={busy} onClick={() => setDeleting(null)}>
          Keep it
        </button>
      </div>
    </div>
  );
  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <h2>Uploads</h2>
          <p>Add a worksheet, quiz, test or any schoolwork, as a photo or PDF.</p>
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
      </div>
      <FormError message={trouble && (trouble.at === null || trouble.at === "list") ? trouble.text : null} />
      {space !== null && space >= ALMOST_FULL && (
        <p className="homework-problem" role="status">
          Your space for pages is almost full. Delete a page you don’t need any more to make room.
        </p>
      )}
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
                    {pageCount(item)} · {progress(item)}
                  </p>
                  {item.error && <p className="homework-problem">{item.error.message}</p>}
                  <UploadMade kidId={kidId} uploadId={item.id} read={item.state === "completed"} />
                </div>
                {item.error?.canRetry && (
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() => void retry(item.id)}
                  >
                    Try again
                  </button>
                )}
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
              {deleting === item.id ? confirmation : trouble?.at === item.id && <FormError message={trouble.text} />}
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
            : `Show ${total - RECENT} older ${total - RECENT === 1 ? "upload" : "uploads"}`}
        </button>
      )}
      {showAll && <ShowMore shown={uploads.length} total={total} what="uploads" onMore={() => setLimit(limit + PAGE)} />}
      {loaded && uploads.length === 0 && !busy && (
        <p>No work has been uploaded for this child yet.</p>
      )}
      {!loaded && !trouble && <p role="status">One moment…</p>}
    </section>
  );
}
