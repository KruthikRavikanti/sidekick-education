"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  CirclePlay,
  Gamepad2,
  ImagePlus,
  ListChecks,
  LoaderCircle,
  ScanLine,
  TriangleAlert,
  X,
} from "lucide-react";
import type { Extraction } from "@/lib/extraction";
import { ExtractionResults } from "./extraction-results";
import { apiFetch, clearCSRF } from "@/lib/account-api";
import { useAccountSession } from "./account-session";
import type { UploadRecord } from "@/lib/learning-types";
import {
  isHeifFile,
  normalizeUploadFile,
  PHOTO_ACCEPT,
  WORK_ACCEPT,
} from "@/lib/upload-files";
import { GameSuggestion, type GameSuggestionState } from "./game-suggestion";
import { uploadPage, waitedUpload, waitingPage } from "@/lib/kid-links";
import { waitForExtras, type Making, type PageExtras } from "@/lib/page-extras";
import { LessonSuggestion } from "./lesson-suggestion";

const MAX_BYTES = 10 * 1024 * 1024;
type Phase = "upload" | "reading" | "results";
// How long the results wait for every answer to be checked before the page is shown anyway.
const CHECK_WAIT_MS = 4 * 60_000;

export function WorksheetReader({ initialUploadId }: { initialUploadId?: string } = {}) {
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
  // While the photo is on screen and Sidekick is working: first the page is read, then every answer is checked.
  const [stage, setStage] = useState<"reading" | "checking">("reading");
  // True once the answers were already checked before the results were shown, so the results screen has nothing to wait for.
  const checkedRef = useRef(false);
  // After that its lesson and game are made, and this says how each is going. The results open once both are here
  // (or not coming), all at once.
  const [making, setMaking] = useState<Making | null>(null);
  const [extras, setExtras] = useState<PageExtras | null>(null);
  const [gameState, setGameState] = useState<GameSuggestionState>(null);
  // Opening the page for an upload that was already read (coming back from its lesson or game).
  // A page that was waiting for its lesson and game finds its upload in the address.
  const [openId] = useState(() => initialUploadId ?? waitedUpload());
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
    setGameState(null);
    setAnswers(undefined);
    setWork(undefined);
    setPhase("upload");
    if (next.size > limits.maxBytes) {
      setError(
        `That file is too large. Choose a file smaller than ${limits.maxBytes / 1024 / 1024} MB.`,
      );
      return;
    }
    if (next.size === 0) {
      setError("That file is empty. Try another photo.");
      return;
    }
    let selected: File;
    try {
      selected = normalizeUploadFile(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Choose another photo.");
      return;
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
        throw new Error(
          data?.error?.message ||
            `That ${noun} couldn’t be opened. Please choose it again.`,
        );
      }
      const pages = Number(response.headers.get("X-Sidekick-Pages")) || null;
      const image = await response.blob();
      if (controller.signal.aborted || selectionRef.current !== selection) return;
      if (image.type !== "image/png" || image.size === 0)
        throw new Error(`That ${noun} couldn’t be opened. Please choose it again.`);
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
          : caught instanceof Error && caught.message !== "Failed to fetch"
            ? caught.message
            : `Sidekick couldn’t connect. Choose the ${noun} again to retry.`,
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
        const response = await apiFetch(`/api/learning/kid/uploads/${encodeURIComponent(openId)}`, {
          signal: controller.signal,
        });
        const record = (await response.json().catch(() => null)) as UploadRecord | null;
        if (controller.signal.aborted) return;
        const read = record?.extraction;
        if (!response.ok || !read?.worksheet || !Array.isArray(read.problems) || !read.problems.length) {
          showUploadAddress(null);
          return;
        }
        checkedRef.current = record?.state === "completed" || record?.state === "failed";
        setAnswers(Array.isArray(record?.answers) ? record.answers : undefined);
        setWork(Array.isArray(record?.work) ? record.work : undefined);
        if (waitedUpload() === openId) {
          // The page was closed or refreshed while its lesson and game were being made: go back to waiting.
          controllerRef.current = controller;
          setStage("checking");
          setPhase("reading");
          setReopening(false);
          const made = await waitForExtras(openId, controller.signal, setMaking);
          if (controller.signal.aborted) return;
          setExtras(made);
          showUploadAddress(openId);
        }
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
        const response = await apiFetch(`/api/learning/kid/uploads/${uploadId}`, {
          signal: controller.signal,
        });
        const record = (await response.json().catch(() => null)) as UploadRecord | null;
        if (controller.signal.aborted) return;
        if (Array.isArray(record?.answers)) setAnswers(record.answers);
        if (Array.isArray(record?.work)) setWork(record.work);
        const finished =
          !response.ok ||
          record?.state === "completed" ||
          record?.state === "failed" ||
          Date.now() - started > 5 * 60_000;
        if (finished) setChecking(false);
        else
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
  }, [phase, uploadId, result]);

  // The address names the upload on show, so leaving for its lesson or game and coming back lands here again.
  function showUploadAddress(id: string | null, waiting = false) {
    const target = id && waiting ? waitingPage(id) : (uploadPage(id) ?? "/kid/homework");
    if (window.location.pathname + window.location.search !== target) window.history.replaceState(null, "", target);
  }

  function reset() {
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
    setGameState(null);
    setAnswers(undefined);
    setWork(undefined);
    setChecking(false);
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
      const body = new FormData();
      body.append("file", file);
      let response = await apiFetch(
        isPDF ? "/api/learning/kid/uploads" : "/api/extract",
        {
          method: "POST",
          body,
          signal: controller.signal,
        },
      );
      let data = await response.json().catch(() => null);
      let savedId = response.headers.get("X-Sidekick-Upload-Id");
      if (isPDF && response.ok && data?.id) {
        savedId = data.id;
        while (
          !data.extraction &&
          ["pending", "processing"].includes(data.state)
        ) {
          await new Promise<void>((resolve, reject) => {
            const abort = () => {
              clearTimeout(timer);
              reject(new DOMException("Aborted", "AbortError"));
            };
            const timer = setTimeout(() => {
              controller.signal.removeEventListener("abort", abort);
              resolve();
            }, 1500);
            if (controller.signal.aborted) abort();
            else
              controller.signal.addEventListener("abort", abort, {
                once: true,
              });
          });
          response = await apiFetch(`/api/learning/kid/uploads/${savedId}`, {
            signal: controller.signal,
          });
          data = await response.json().catch(() => null);
          if (typeof data?.pagesRead === "number") setPagesRead(data.pagesRead);
          if (!response.ok) break;
        }
        if (response.ok) {
          const record = data as UploadRecord;
          if (!record.extraction)
            throw new Error(
              typeof record.error === "object"
                ? record.error?.message
                : "The page couldn’t be read. Please retry.",
            );
          data = record.extraction;
        }
      }
      if (controller.signal.aborted || controllerRef.current !== controller)
        return;
      if (
        response.status === 401 ||
        (response.status === 403 &&
          ["kid_required", "parent_required"].includes(data?.error?.code)) ||
        (response.status === 409 && data?.error?.code === "profile_changed")
      ) {
        await refresh(false);
        return;
      }
      // A rejected token does not mean the child changed. Keep the selected
      // photo, show the error, and fetch a fresh token when they retry.
      if (response.status === 403 && data?.error?.code === "csrf_failed") {
        clearCSRF();
        throw new Error(
          "We couldn’t verify this upload. Tap Read my work again to retry.",
        );
      }
      if (!response.ok)
        throw new Error(
          data?.error?.message ||
            "Sidekick’s reader couldn’t finish this upload. Please try again.",
        );
      if (
        !data?.worksheet ||
        !Array.isArray(data.problems) ||
        !data.problems.length
      )
        throw new Error(
          "No problems could be read. Try a clearer photo with the whole page in view.",
        );
      // The page is read. Its answers are checked on the server next, and the results wait for that, so a child
      // never sees a page where some problems are still being checked. The reading's own time limit no longer
      // applies; if checking takes longer than CHECK_WAIT_MS the page is shown and finishes filling in by itself.
      clearTimeout(timeout);
      let verdicts: UploadRecord["answers"];
      let progress: UploadRecord["work"];
      if (savedId && (data as Extraction).source !== "fixture") {
        setStage("checking");
        const started = Date.now();
        try {
          while (Date.now() - started < CHECK_WAIT_MS) {
            const check = await apiFetch(`/api/learning/kid/uploads/${savedId}`, { signal: controller.signal });
            const record = (await check.json().catch(() => null)) as UploadRecord | null;
            if (Array.isArray(record?.answers)) verdicts = record.answers;
            if (Array.isArray(record?.work)) progress = record.work;
            if (!check.ok || record?.state === "completed" || record?.state === "failed") {
              checkedRef.current = true;
              break;
            }
            await new Promise<void>((resolve, reject) => {
              const abort = () => {
                clearTimeout(timer);
                reject(new DOMException("Aborted", "AbortError"));
              };
              const timer = setTimeout(() => {
                controller.signal.removeEventListener("abort", abort);
                resolve();
              }, 1500);
              if (controller.signal.aborted) abort();
              else controller.signal.addEventListener("abort", abort, { once: true });
            });
          }
        } catch {
          // A dropped connection while waiting does not lose the page that was read. Cancel is handled just below.
        }
        if (controller.signal.aborted || controllerRef.current !== controller) return;
        // Its lesson and game come next, and the results wait for both, so everything is there at once.
        showUploadAddress(savedId, true);
        const made = await waitForExtras(savedId, controller.signal, setMaking);
        if (controller.signal.aborted || controllerRef.current !== controller) return;
        setExtras(made);
      }
      setAnswers(verdicts);
      setWork(progress);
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
          : caught instanceof Error && caught.message !== "Failed to fetch"
            ? caught.message
            : "Sidekick couldn’t connect. Check your connection and try again.",
      );
      setPhase("upload");
    } finally {
      clearTimeout(timeout);
    }
  }

  const heroLine =
    gameState === "ready"
      ? "Sidekick turned your work into a game. Play it first, then peek at your page below."
      : gameState === "building" || gameState === "in_review"
        ? "Sidekick is making a game from your work. While you wait, peek at your page below."
        : "Here's your page, problem by problem.";

  return (
    <div className="app-shell">
      <header className="site-header">
        <a href="/" aria-label="Sidekick home">
          <img
            src="/sidekick-logo.svg"
            width="164"
            height="49"
            alt="Sidekick"
          />
        </a>
      </header>
      <main className={phase === "results" ? "main-results" : "main-upload"}>
        {phase === "results" && result ? (
          <div>
            <ExtractionResults
              result={result}
              firstName={session?.activeKid?.firstName}
              heroLine={heroLine}
              onReset={reset}
              checks={answers?.map((correctness, i) => ({ correctness, work: work?.[i] }))}
              checking={checking}
              next={
                uploadId ? (
                  <>
                    <LessonSuggestion key={`lesson:${uploadId}`} uploadId={uploadId} initial={extras?.lesson} />
                    <GameSuggestion
                      key={`game:${uploadId}`}
                      uploadId={uploadId}
                      initial={extras?.game}
                      onStateChange={setGameState}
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
              <div className="card-topline">
                <span className="step-dot">1</span>
                <span>
                  {phase === "reading"
                    ? "A little reading magic"
                    : file
                      ? "Looking good?"
                      : "Start with your work"}
                </span>
              </div>
              {phase === "reading" ? (
                <div className="reading-state" role="status" aria-live="polite">
                  {/* The child's own page is the star: shown clearly, with the scan line moving over it. */}
                  <div className={`reading-picture ${pdfPages && pdfPages > 1 ? "is-stack" : ""}`}>
                    {preview ? (
                      <img src={preview} alt="Work being read" />
                    ) : (
                      <div className="reading-icon">
                        <ScanLine size={29} aria-hidden="true" />
                      </div>
                    )}
                    {!making && <div className="scan-beam" />}
                    {pdfPages && pdfPages > 1 && (
                      <span className="reading-page-count">
                        {stage === "checking"
                          ? `All ${pdfPages} pages`
                          : `Page ${Math.min(pagesRead + 1, pdfPages)} of ${pdfPages}`}
                      </span>
                    )}
                  </div>
                  <h2>
                    {making
                      ? `Making your ${[making.lesson === "making" && "lesson", making.game === "making" && "game"].filter(Boolean).join(" and ")}…`
                      : stage === "checking"
                        ? "Checking your answers…"
                        : "Reading your work…"}
                  </h2>
                  {making && <p>This takes a couple of minutes.</p>}
                  {/* Steps in color: what is going now glows, what is done gets a tick. The lesson and the game are made
                      side by side, and one that is not coming for this page leaves the row. */}
                  <ol className="reading-steps" aria-label="Steps">
                    {(
                      [
                        { key: "read", label: "Read", icon: <ScanLine size={22} aria-hidden="true" /> },
                        { key: "check", label: "Check", icon: <ListChecks size={22} aria-hidden="true" /> },
                        { key: "learn", label: "Learn", icon: <CirclePlay size={22} aria-hidden="true" /> },
                        { key: "play", label: "Play", icon: <Gamepad2 size={22} aria-hidden="true" /> },
                      ] as const
                    ).map((step, i) => {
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
                          <span className="reading-step-icon">
                            {state === "done" ? <Check size={22} aria-hidden="true" /> : step.icon}
                          </span>
                          <span className="reading-step-label">{step.label}</span>
                        </li>
                      );
                    })}
                  </ol>
                  <button
                    className="text-button"
                    onClick={() => {
                      controllerRef.current?.abort();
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
                      ) : null}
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
                      <div
                        className="worksheet-illustration"
                        aria-hidden="true"
                      >
                        <div className="paper">
                          <span />
                          <span />
                          <div className="paper-equation">½ + ⅓</div>
                          <span />
                        </div>
                        <div className="camera-bubble">
                          <Camera size={24} strokeWidth={2} />
                        </div>
                        <span className="illustration-spark">✳</span>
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
                        <strong>Let’s try that again.</strong>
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
