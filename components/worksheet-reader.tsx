"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  Gamepad2,
  ImagePlus,
  LoaderCircle,
  ScanLine,
  TriangleAlert,
  X,
} from "lucide-react";
import type { Extraction } from "@/lib/extraction";
import { ExtractionResults } from "./extraction-results";
import { apiFetch, clearCSRF, errorMessage, FriendlyError, serverMessage } from "@/lib/account-api";
import { ask, checkAgain, forgetReading, pause, readingKey, resumeWork, sendWork, stillWorking, waitForChecks } from "@/lib/send-work";
import { useAccountSession } from "./account-session";
import type { UploadRecord } from "@/lib/learning-types";
import {
  isHeifFile,
  COVERED_TOP,
  normalizeUploadFile,
  shrinkPhoto,
  PHOTO_ACCEPT,
  WORK_ACCEPT,
} from "@/lib/upload-files";
import { GameSuggestion } from "./game-suggestion";
import { pageSeen, uploadPage, waitedUpload, waitingPage } from "@/lib/kid-links";
import { waitForExtras, type Making, type PageExtras } from "@/lib/page-extras";
import { LessonSuggestion } from "./lesson-suggestion";
import { PieceFace, PieceShape, useNarrow } from "./puzzle-piece";

const MAX_BYTES = 10 * 1024 * 1024;
const STEPS = [
  { key: "read", label: "Read" },
  { key: "check", label: "Check" },
  { key: "learn", label: "Learn" },
  { key: "play", label: "Play" },
] as const;

type Phase = "upload" | "reading" | "results";
// How long the results wait for every answer to be checked before the page is shown anyway.
const CHECK_WAIT_MS = 4 * 60_000;
const REMOVED = "A grown-up may have deleted it. You can upload another page here.";

/** One of the two big pieces that come together while a lesson and a game are being made. */
function MakingPiece({ side, ready }: { side: "learn" | "play"; ready: boolean }) {
  const narrow = useNarrow();
  const learn = side === "learn";
  return (
    <span className={`making-piece making-${side}`}>
      <PieceShape shade={learn ? "orange" : "lime"} edges={narrow ? (learn ? [0, 0, 1, 0] : [-1, 0, 0, 0]) : learn ? [1, 1, 0, 0] : [0, 0, 1, -1]} knob={narrow ? 42 : 62} />
      <span className="making-title">
        <PieceFace who={learn ? "orange" : "lime"} />
        <span className="reading-step-label">{learn ? "Learn" : "Play"}</span>
      </span>
      <span className="making-card">
        <span className={`making-art making-art-${side}`} aria-hidden="true">
          {learn ? <><i /><i /><i /><i /></> : <b><Gamepad2 size={34} /></b>}
        </span>
        <span className="making-state">
          {ready ? <><Check size={20} strokeWidth={3.2} aria-hidden="true" />Ready</> : <>Making it<span className="making-dots" aria-hidden="true"><i /><i /><i /></span></>}
        </span>
      </span>
    </span>
  );
}

/** Checking stopped on our side: what happened, and a way on. When today's reading is used up, trying again has to wait. */
function CheckingStopped({ stopped, trying, failed, onTry }: { stopped: NonNullable<UploadRecord["error"]>; trying: boolean; failed: boolean; onTry: () => void }) {
  const later = stopped.code === "daily_usage_limit";
  return (
    <section className="lesson-suggestion lesson-suggestion-soon" aria-label="Checking stopped" role="status">
      <span className="lesson-suggestion-art" aria-hidden="true">
        <TriangleAlert size={40} strokeWidth={2.2} />
      </span>
      <div className="lesson-suggestion-copy">
        <h2>{later ? "We’ll check the rest tomorrow." : "We couldn’t check all of your answers."}</h2>
        <p>{later ? "Your family has used all of today’s reading. Your page is safe. Come back tomorrow to finish it." : "That’s on us, not you. Your page is safe."}</p>
        {!later && stopped.canRetry && (
          <div className="lesson-suggestion-actions">
            <button className="button primary" type="button" disabled={trying} onClick={onTry}>
              {trying ? "Trying again…" : "Try again"}
            </button>
          </div>
        )}
        {failed && <p role="alert">That didn’t go through. Check your connection and try again.</p>}
      </div>
    </section>
  );
}

export function WorksheetReader({ initialUploadId, header }: { initialUploadId?: string; header?: ReactNode } = {}) {
  const { session, refresh } = useAccountSession();
  const [file, setFile] = useState<File | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  // How many pages a chosen PDF has, from its preview.
  const [pdfPages, setPdfPages] = useState<number | null>(null);
  // How many pages have been read so far, while a PDF is being read.
  const [pagesRead, setPagesRead] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [phase, setPhase] = useState<Phase>("upload");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Extraction | null>(null);
  const [uploadId, setUploadId] = useState<string | null>(null);
  // Whether each answer was right. They arrive a little after the page is read.
  const [answers, setAnswers] = useState<UploadRecord["answers"]>();
  // How far each answer's work got, alongside the verdicts.
  const [work, setWork] = useState<UploadRecord["work"]>();
  const [checking, setChecking] = useState(false);
  // Why the checking stopped before every answer was through, when it was our side that stopped it.
  const [stopped, setStopped] = useState<UploadRecord["error"]>(null);
  const [retry, setRetry] = useState<"asking" | "failed" | null>(null);
  // How many times this page was taken up again. Its lesson and game are asked for afresh each time.
  const [round, setRound] = useState(0);
  // While the photo is on screen and Sidekick is working: first the page is read, then every answer is checked.
  const [stage, setStage] = useState<"reading" | "checking">("reading");
  // True once the answers were already checked before the results were shown, so the results screen has nothing to wait for.
  const checkedRef = useRef(false);
  // After that its lesson and game are made, and this says how each is going. The results open once both are here
  // (or not coming), all at once.
  const [making, setMaking] = useState<Making | null>(null);
  const [extras, setExtras] = useState<PageExtras | null>(null);
  // Opening the page for an upload that was already read (coming back from its lesson or game).
  // A page that was waiting for its lesson and game finds its upload in the address.
  const [openId, setOpenId] = useState(() => initialUploadId ?? waitedUpload());
  const [reopening, setReopening] = useState(!!openId);
  const [limits, setLimits] = useState({ maxBytes: MAX_BYTES, maxPages: 6 });
  const uploadRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const preparationRef = useRef<AbortController | null>(null);
  const selectionRef = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const readRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/api/learning/upload-limits", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data?.maxBytes && data?.maxPages) setLimits(data);
      })
      .catch(() => {});
    return () => {
      controller.abort();
      controllerRef.current?.abort();
      preparationRef.current?.abort();
      selectionRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (!previewBlob) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(previewBlob);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [previewBlob]);

  useEffect(() => {
    if (phase === "results") document.getElementById("results-title")?.focus();
  }, [phase]);

  async function selectFile(next: File | undefined) {
    if (!next) return;
    const selection = ++selectionRef.current;
    controllerRef.current?.abort();
    preparationRef.current?.abort();
    preparationRef.current = null;
    setPreparing(false);
    setFile(null);
    setPreview(null);
    setPreviewBlob(null);
    setPdfPages(null);
    setError(null);
    setResult(null);
    setUploadId(null);
    setAnswers(undefined);
    setWork(undefined);
    setPhase("upload");
    if (next.size === 0) {
      setError("That file is empty. Try another photo.");
      return;
    }
    let selected: File;
    try {
      selected = normalizeUploadFile(next);
    } catch (caught) {
      setError(errorMessage(caught));
      return;
    }
    if (selected.size > limits.maxBytes) {
      // A phone's biggest photos are more than can be sent. They are made smaller here first.
      setFile(selected);
      setPreparing(true);
      const smaller = await shrinkPhoto(selected, limits.maxBytes);
      if (selectionRef.current !== selection) return;
      setPreparing(false);
      if (!smaller) {
        setFile(null);
        setError(`That file is too large. Choose a file smaller than ${limits.maxBytes / 1024 / 1024} MB.`);
        return;
      }
      selected = smaller;
    }
    setFile(selected);
    const isPDF = selected.type === "application/pdf";
    const noun = isPDF ? "PDF" : "photo";
    if (!isHeifFile(selected) && !isPDF) {
      setPreviewBlob(selected);
      setTimeout(() => {
        if (selectionRef.current === selection) readRef.current?.focus();
      }, 0);
      return;
    }

    // Browsers cannot all display Apple photo originals, and a PDF has no picture of its own. The server makes a
    // temporary preview (a PDF's first page) without storing anything; Read my work still submits the original bytes.
    const controller = new AbortController();
    preparationRef.current = controller;
    setPreparing(true);
    const timeout = setTimeout(() => controller.abort("timeout"), 30000);
    try {
      const body = new FormData();
      body.append("file", selected);
      const response = await apiFetch("/api/images/preview", {
        method: "POST",
        body,
        signal: controller.signal,
      });
      if (controller.signal.aborted || selectionRef.current !== selection) return;
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        if (controller.signal.aborted || selectionRef.current !== selection) return;
        if (
          response.status === 401 ||
          (response.status === 403 &&
            ["kid_required", "parent_required"].includes(data?.error?.code)) ||
          (response.status === 409 && data?.error?.code === "profile_changed")
        ) {
          await refresh(false);
          return;
        }
        if (data?.error?.code === "csrf_failed") clearCSRF();
        throw new FriendlyError(
          serverMessage(data, response.status, `That ${noun} couldn’t be opened. Please choose it again.`),
        );
      }
      const pages = Number(response.headers.get("X-Sidekick-Pages")) || null;
      const image = await response.blob();
      if (controller.signal.aborted || selectionRef.current !== selection) return;
      if (image.type !== "image/png" || image.size === 0)
        throw new FriendlyError(`That ${noun} couldn’t be opened. Please choose it again.`);
      setPdfPages(isPDF ? pages : null);
      setPreviewBlob(image);
      setTimeout(() => {
        if (selectionRef.current === selection) readRef.current?.focus();
      }, 0);
    } catch (caught) {
      if (
        selectionRef.current !== selection ||
        (controller.signal.aborted && controller.signal.reason !== "timeout")
      )
        return;
      setFile(null);
      setPreviewBlob(null);
      setError(
        controller.signal.reason === "timeout"
          ? `Opening this ${noun} took too long. Choose it again or try another one.`
          : caught instanceof FriendlyError
            ? caught.message
            : `Sidekick couldn’t connect. Check your connection and choose the ${noun} again.`,
      );
    } finally {
      clearTimeout(timeout);
      if (selectionRef.current === selection) {
        setPreparing(false);
        preparationRef.current = null;
      }
    }
  }

  // /kid/homework?upload=ID shows that upload's page again, from what the server kept: what was read, the
  // verdicts, and its lesson and game cards. An upload that cannot be opened leaves the plain upload screen.
  useEffect(() => {
    if (!openId) return;
    const controller = new AbortController();
    void (async () => {
      try {
        let reply = await ask(`/api/learning/kid/uploads/${encodeURIComponent(openId)}`, controller.signal);
        // A connection that dropped for a moment does not close the page.
        for (let tries = 0; tries < 30 && (!reply || reply.response.status >= 500); tries++) {
          await pause(2000, controller.signal);
          reply = await ask(`/api/learning/kid/uploads/${encodeURIComponent(openId)}`, controller.signal);
        }
        const record = reply?.data as UploadRecord | null;
        if (controller.signal.aborted) return;
        const read = record?.extraction;
        if (!reply?.response.ok || !read?.worksheet || !Array.isArray(read.problems) || !read.problems.length) {
          showUploadAddress(null);
          return;
        }
        checkedRef.current = !stillWorking(record!);
        let gaveUp = (checkedRef.current && record?.error) || null;
        setAnswers(Array.isArray(record?.answers) ? record.answers : undefined);
        setWork(Array.isArray(record?.work) ? record.work : undefined);
        if (waitedUpload() === openId) {
          // The page was closed or refreshed while its answers were checked, or its lesson and game made: go back to
          // waiting. A demo page has none of that to wait for.
          if (read.source !== "fixture") {
            controllerRef.current = controller;
            setStage("checking");
            setPhase("reading");
            setReopening(false);
            const checks = await waitForChecks(openId, controller.signal, CHECK_WAIT_MS);
            if (checks.gone) {
              removed();
              return;
            }
            if (checks.answers) setAnswers(checks.answers);
            if (checks.work) setWork(checks.work);
            checkedRef.current = checks.done;
            gaveUp = checks.stopped;
            const made = gaveUp ? null : await waitForExtras(openId, controller.signal, setMaking);
            if (controller.signal.aborted) return;
            setExtras(made);
          }
          showUploadAddress(openId);
        }
        setStopped(gaveUp);
        setResult(read);
        setUploadId(openId);
        setPhase("results");
      } catch {
        if (!controller.signal.aborted) showUploadAddress(null);
      } finally {
        if (!controller.signal.aborted) setReopening(false);
      }
    })();
    return () => controller.abort();
  }, [openId]);

  // Follow a page this tab had already sent, until it is read. It then opens like any page that was read before.
  async function pickUp(key: string, controller: AbortController) {
    try {
      const sent = await resumeWork(key, controller.signal, setPagesRead);
      forgetReading();
      if (sent?.id && sent.response.ok && !sent.failed) {
        showUploadAddress(sent.id, true);
        setOpenId(sent.id);
        return;
      }
      if (sent?.failed) setError(sent.failed);
      setPhase("upload");
    } catch {
      if (!controller.signal.aborted) setPhase("upload");
    }
  }

  // The phone closed this page, or it was refreshed, while work was being read. The server went on reading, so the
  // child finds the same screen again and then their page. Nothing is sent a second time.
  useEffect(() => {
    const key = openId ? null : readingKey();
    if (!key) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    setStage("reading");
    setPhase("reading");
    void pickUp(key, controller);
    return () => controller.abort();
    // Once, when the page opens.
  }, []);

  // Checking runs on the server after the page is read. Ask for the verdicts until every answer has one,
  // the work fails, or a few minutes pass; demo pages are never checked.
  useEffect(() => {
    if (phase !== "results" || !uploadId || !result || result.source === "fixture" || checkedRef.current)
      return;
    const controller = new AbortController();
    const started = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    setChecking(true);
    async function poll() {
      try {
        const look = await ask(`/api/learning/kid/uploads/${uploadId}`, controller.signal);
        const record = look?.data as UploadRecord | null | undefined;
        if (controller.signal.aborted) return;
        if (look?.response.status === 404) {
          removed();
          return;
        }
        if (Array.isArray(record?.answers)) setAnswers(record.answers);
        if (Array.isArray(record?.work)) setWork(record.work);
        // A look that did not get through is no answer: look again.
        const heard = !!look && look.response.status < 500;
        const finished =
          (heard && (!look.response.ok || !stillWorking(record!))) ||
          Date.now() - started > 5 * 60_000;
        if (finished) {
          setChecking(false);
          setStopped((heard && look.response.ok && !stillWorking(record!) && record!.error) || null);
          if (round) setExtras(null);
        } else
          timer = setTimeout(
            () => void poll(),
            Date.now() - started < 60_000 ? 2500 : 6000,
          );
      } catch {
        if (!controller.signal.aborted) setChecking(false);
      }
    }
    void poll();
    return () => {
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [phase, uploadId, result, round]);

  async function tryAgain() {
    if (!uploadId || retry === "asking") return;
    setRetry("asking");
    const asked = await checkAgain(uploadId, new AbortController().signal).catch(() => false);
    setRetry(asked ? null : "failed");
    if (!asked) return;
    checkedRef.current = false;
    setStopped(null);
    setExtras(null);
    setRound((value) => value + 1);
  }

  // The address names the upload on show, so leaving for its lesson or game and coming back lands here again.
  function showUploadAddress(id: string | null, waiting = false) {
    if (id && !waiting) pageSeen(id);
    const target = id && waiting ? waitingPage(id) : (uploadPage(id) ?? "/kid/homework");
    if (window.location.pathname + window.location.search !== target) window.history.replaceState(null, "", target);
  }

  function reset() {
    forgetReading();
    showUploadAddress(null);
    selectionRef.current += 1;
    controllerRef.current?.abort();
    preparationRef.current?.abort();
    preparationRef.current = null;
    setPreparing(false);
    setPhase("upload");
    setFile(null);
    setPreviewBlob(null);
    setPreview(null);
    setResult(null);
    setUploadId(null);
    setAnswers(undefined);
    setWork(undefined);
    setChecking(false);
    setStopped(null);
    setRetry(null);
    setRound(0);
    checkedRef.current = false;
    setStage("reading");
    setMaking(null);
    setExtras(null);
    setError(null);
    if (uploadRef.current) uploadRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "instant" });
    setTimeout(() => headingRef.current?.focus(), 0);
  }

  // The page was deleted while its answers were being checked: there is nothing left to show.
  function removed() {
    reset();
    setError(REMOVED);
  }

  async function readWorksheet() {
    if (!file || preparing || !previewBlob || phase === "reading") return;
    const controller = new AbortController();
    controllerRef.current = controller;
    checkedRef.current = false;
    setStage("reading");
    setMaking(null);
    setExtras(null);
    setPagesRead(0);
    setPhase("reading");
    setError(null);
    const isPDF = file.type === "application/pdf";
    const timeout = setTimeout(
      () => controller.abort("timeout"),
      // Allow the provider's supported 180-second deadline plus upload/queue
      // overhead. The API proxy must outlive this browser request budget.
      isPDF ? 600000 : 240000,
    );
    try {
      const { response, data, id: savedId, failed } = await sendWork(file, controller.signal, setPagesRead);
      if (controller.signal.aborted || controllerRef.current !== controller)
        return;
      if (
        response.status === 401 ||
        (response.status === 403 &&
          ["kid_required", "parent_required"].includes(data?.error?.code)) ||
        (response.status === 409 && data?.error?.code === "profile_changed")
      ) {
        const key = readingKey();
        await refresh(false);
        // Still on this screen: it is the same child, whose name, grade or picture a parent changed meanwhile. The page
        // was read all the same, so find it again. Another child never sees it: the server only knows the key for its own.
        if (controller.signal.aborted || controllerRef.current !== controller) return;
        if (key) await pickUp(key, controller);
        else setPhase("upload");
        return;
      }
      // A rejected token does not mean the child changed. Keep the selected
      // photo, show the error, and fetch a fresh token when they retry.
      if (response.status === 403 && data?.error?.code === "csrf_failed") {
        clearCSRF();
        throw new FriendlyError(
          "That didn’t go through. Tap Read my work again.",
        );
      }
      if (!response.ok || failed !== undefined)
        throw new FriendlyError(
          failed || serverMessage(data, response.status, "Sidekick’s reader couldn’t finish this upload. Please try again."),
        );
      if (
        !data?.worksheet ||
        !Array.isArray(data.problems) ||
        !data.problems.length
      )
        throw new FriendlyError(
          "No problems could be read. Try a clearer photo with the whole page in view.",
        );
      // The page is read. Its answers are checked on the server next, and the results wait for that, so a child
      // never sees a page where some problems are still being checked. The reading's own time limit no longer
      // applies; if checking takes longer than CHECK_WAIT_MS the page is shown and finishes filling in by itself.
      clearTimeout(timeout);
      let verdicts: UploadRecord["answers"];
      let progress: UploadRecord["work"];
      let gaveUp: UploadRecord["error"] = null;
      if (savedId && (data as Extraction).source !== "fixture") {
        setStage("checking");
        try {
          const checks = await waitForChecks(savedId, controller.signal, CHECK_WAIT_MS);
          if (checks.gone && controllerRef.current === controller) {
            removed();
            return;
          }
          verdicts = checks.answers;
          progress = checks.work;
          gaveUp = checks.stopped;
          checkedRef.current = checks.done;
        } catch {
          // A dropped connection while waiting does not lose the page that was read. Cancel is handled just below.
        }
        if (controller.signal.aborted || controllerRef.current !== controller) return;
        // Its lesson and game come next, and the results wait for both, so everything is there at once.
        showUploadAddress(savedId, true);
        const made = gaveUp ? null : await waitForExtras(savedId, controller.signal, setMaking);
        if (controller.signal.aborted || controllerRef.current !== controller) return;
        setExtras(made);
      }
      setAnswers(verdicts);
      setWork(progress);
      setStopped(gaveUp);
      setRetry(null);
      setRound(0);
      setResult(data as Extraction);
      setUploadId(savedId);
      setPhase("results");
      if (savedId) showUploadAddress(savedId);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (caught) {
      if (
        controllerRef.current !== controller ||
        (controller.signal.aborted && controller.signal.reason !== "timeout")
      )
        return;
      setError(
        controller.signal.reason === "timeout"
          ? "Reading took too long. Please try again."
          : errorMessage(caught),
      );
      setPhase("upload");
    } finally {
      clearTimeout(timeout);
      if (controllerRef.current === controller) forgetReading();
    }
  }

  return (
    <div className={`app-shell${phase === "reading" ? " is-waiting" : ""}`}>
      {header}
      <main className={phase === "results" ? "main-results" : "main-upload"}>
        {phase === "results" && result ? (
          <div>
            <ExtractionResults
              result={result}
              firstName={session?.activeKid?.firstName}
              onReset={reset}
              checks={answers?.map((correctness, i) => ({ correctness, work: work?.[i] }))}
              checking={checking}
              next={
                stopped && uploadId ? (
                  <CheckingStopped stopped={stopped} trying={retry === "asking"} failed={retry === "failed"} onTry={() => void tryAgain()} />
                ) : uploadId ? (
                  <>
                    <LessonSuggestion key={`lesson:${uploadId}:${round}`} uploadId={uploadId} initial={extras?.lesson} />
                    <GameSuggestion
                      key={`game:${uploadId}:${round}`}
                      uploadId={uploadId}
                      initial={extras?.game}
                      hardToRead={result.problems.filter((item) => item.question.uncertain || !item.question.text).length * 2 >= result.problems.length}
                    />
                  </>
                ) : undefined
              }
            />
          </div>
        ) : reopening ? (
          <div className="game-waiting" role="status">
            <LoaderCircle className="spinner" size={26} aria-hidden="true" />
            <p>Opening your page…</p>
          </div>
        ) : (
          <>
            <h1 className="upload-heading" ref={headingRef} tabIndex={-1}>
              Upload any of your work
            </h1>
            <section
              className={`upload-card ${file ? "has-photo" : ""}`}
              aria-label="Upload work"
            >
              {phase !== "reading" && <div className="card-topline">
                <span className="step-dot">1</span>
                <span>
                  {file ? "Looking good?" : "Start with your work"}
                </span>
              </div>}
              {phase === "reading" ? (
                <div className="reading-state" role="status" aria-live="polite">
                  {/* The child's own page is the star: shown clearly, with the scan line moving over it. */}
                  {!making && <div className={`reading-picture ${pdfPages && pdfPages > 1 ? "is-stack" : ""}`}>
                    {preview ? (
                      <img src={preview} alt="Work being read" />
                    ) : (
                      <div className="reading-icon">
                        <ScanLine size={29} aria-hidden="true" />
                      </div>
                    )}
                    <div className="scan-beam" />
                    {pdfPages && pdfPages > 1 && (
                      <span className="reading-page-count">
                        {stage === "checking"
                          ? `All ${pdfPages} pages`
                          : `Page ${Math.min(pagesRead + 1, pdfPages)} of ${pdfPages}`}
                      </span>
                    )}
                  </div>}
                  <h2>
                    {making
                      ? `Making your ${[making.lesson === "making" && "lesson", making.game === "making" && "game"].filter(Boolean).join(" and ")}…`
                      : stage === "checking"
                        ? "Checking your answers…"
                        : "Reading your work…"}
                  </h2>
                  {making && <p>This takes a couple of minutes.</p>}
                  {/* The steps are pieces of one strip: what is done, what is going now, what comes next. Once the page is
                      read and checked, its lesson and game are two big pieces that slide together. The one that is not
                      coming for this page is left out. */}
                  <ol className={`reading-steps${making ? " is-making" : ""}`} aria-label="Steps">
                    {STEPS.map((step, i) => {
                      const now = stage === "checking" ? 1 : 0;
                      const made = making && { read: "ready", check: "ready", learn: making.lesson, play: making.game }[step.key];
                      if (made === "none") return null;
                      const state = made ? (made === "ready" ? "done" : "now") : i < now ? "done" : i === now ? "now" : "next";
                      return (
                        <li
                          key={step.key}
                          className={`reading-step step-${step.key} is-${state}`}
                          aria-current={state === "now" ? "step" : undefined}
                        >
                          {making && (step.key === "learn" || step.key === "play") ? (
                            <MakingPiece side={step.key} ready={state === "done"} />
                          ) : (
                            <>
                              {!making && <PieceShape edges={[0, i < STEPS.length - 1 ? 1 : 0, 0, i ? -1 : 0]} knob={18} radius={8} />}
                              {state === "done" ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : null}
                              <span className="reading-step-label">{step.label}</span>
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                  <button
                    className="text-button"
                    onClick={() => {
                      controllerRef.current?.abort();
                      forgetReading();
                      showUploadAddress(null);
                      setPhase("upload");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  {file ? (
                    <div className="preview-area">
                      <div className="preview-toolbar">
                        <span>
                          {preparing ? (
                            <LoaderCircle
                              size={15}
                              className="spinner"
                              aria-hidden="true"
                            />
                          ) : (
                            <Check size={15} aria-hidden="true" />
                          )}
                          {preparing
                            ? file.type === "application/pdf"
                              ? "Preparing PDF"
                              : "Preparing photo"
                            : file.type === "application/pdf"
                              ? "PDF ready"
                              : "Photo ready"}
                        </span>
                        <button
                          className="icon-button"
                          onClick={reset}
                          aria-label="Remove photo"
                        >
                          <X size={18} />
                        </button>
                      </div>
                      {preparing ? (
                        <div
                          className="reading-state"
                          role="status"
                          aria-live="polite"
                        >
                          <LoaderCircle
                            size={28}
                            className="spinner"
                            aria-hidden="true"
                          />
                          <h2>{file.type === "application/pdf" ? "Preparing your PDF…" : "Preparing your photo…"}</h2>
                          <p>Your preview will be ready in a moment.</p>
                        </div>
                      ) : preview ? (
                        <span className="worksheet-preview-frame">
                        <img
                          className="worksheet-preview"
                          src={preview}
                          alt="Preview of your selected work"
                          onError={() => {
                            setFile(null);
                            setPreviewBlob(null);
                            setError(
                              "That image couldn’t be opened. Choose another photo.",
                            );
                          }}
                        />
                        {file.type !== "application/pdf" && <span className="worksheet-preview-top" style={{ height: `${COVERED_TOP * 100}%` }} aria-hidden="true" />}
                        </span>
                      ) : null}
                      {preview && !preparing && file.type !== "application/pdf" && (
                        <p className="preview-top-note">We cover the top edge, in case a name is there. Leave a little space above the first problem.</p>
                      )}
                      <p className="file-caption">
                        {file.name}
                        {pdfPages ? ` · ${pdfPages} ${pdfPages === 1 ? "page" : "pages"}` : ""} ·{" "}
                        {(file.size / 1024 / 1024).toFixed(1)} MB
                      </p>
                    </div>
                  ) : (
                    <div
                      className="upload-dropzone"
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        void selectFile(event.dataTransfer.files[0]);
                      }}
                    >
                      <div className="worksheet-illustration lined-paper" aria-hidden="true">
                        <span className="handwriting">7 × 8 = 56</span>
                        <div className="camera-bubble">
                          <Camera size={24} strokeWidth={2} />
                        </div>
                      </div>
                      <h2>Snap the whole page.</h2>
                      <span className="drop-hint">
                        You can drop an image here, too.
                      </span>
                    </div>
                  )}
                  {error && (
                    <div className="error-message" role="alert">
                      <TriangleAlert size={19} aria-hidden="true" />
                      <div>
                        <strong>{error === REMOVED ? "This page was removed." : "Let’s try that again."}</strong>
                        <p>{error}</p>
                      </div>
                    </div>
                  )}
                  <div className="upload-actions">
                    {file ? (
                      <>
                        <button
                          ref={readRef}
                          className="button primary"
                          onClick={readWorksheet}
                          disabled={preparing || !preview}
                        >
                          Read my work
                          <ArrowRight size={20} aria-hidden="true" />
                        </button>
                        <div className="secondary-actions">
                          <button
                            className="text-button"
                            onClick={() => {
                              headingRef.current?.focus();
                              cameraRef.current?.click();
                            }}
                          >
                            <Camera size={17} aria-hidden="true" />
                            Retake photo
                          </button>
                          <button
                            className="text-button"
                            onClick={() => {
                              headingRef.current?.focus();
                              uploadRef.current?.click();
                            }}
                          >
                            <ImagePlus size={17} aria-hidden="true" />
                            Change image
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <button
                          className="button primary"
                          onClick={() => uploadRef.current?.click()}
                        >
                          <ImagePlus size={20} aria-hidden="true" />
                          Choose an image
                          <ArrowRight size={19} aria-hidden="true" />
                        </button>
                        <button
                          className="text-button camera-action"
                          onClick={() => cameraRef.current?.click()}
                        >
                          <Camera size={18} aria-hidden="true" />
                          Take a photo
                        </button>
                        <p className="file-types">
                          JPG, PNG, WebP, HEIC, HEIF, or PDF · Up to{" "}
                          {limits.maxBytes / 1024 / 1024} MB
                        </p>
                      </>
                    )}
                  </div>
                </>
              )}
              <input
                ref={uploadRef}
                className="visually-hidden"
                type="file"
                accept={WORK_ACCEPT}
                tabIndex={-1}
                disabled={phase === "reading"}
                aria-label="Choose work image"
                onChange={(event) => {
                  void selectFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <input
                ref={cameraRef}
                className="visually-hidden"
                type="file"
                accept={PHOTO_ACCEPT}
                capture="environment"
                tabIndex={-1}
                disabled={phase === "reading"}
                aria-label="Take work photo"
                onChange={(event) => {
                  void selectFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </section>
            <div className="below-card">
              {file && phase !== "reading" && (
                <button className="text-button back-button" onClick={reset}>
                  <ChevronLeft size={16} aria-hidden="true" />
                  Start over
                </button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
