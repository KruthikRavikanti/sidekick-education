// Sends a page to be read and follows it until it is. The server goes on reading after a phone drops its connection,
// so a lost reply is not a lost page: this asks for it again instead of making the child start over.
import { apiFetch, CONNECTION_MESSAGE, FriendlyError } from "./account-api";
import type { UploadRecord } from "./learning-types";

const LOOK_MS = 1500;
// With no connection for this long, the child is told, and keeps the photo.
const LOST_MS = 60_000;
const KEY = "sidekick-reading";
const KEEP_MS = 10 * 60_000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Reply = { response: Response; data: any };

export function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
  });
}

/** One request. null when the connection dropped before the whole reply was here. */
export async function ask(path: string, signal: AbortSignal, init: RequestInit = {}): Promise<Reply | null> {
  try {
    const response = await apiFetch(path, { ...init, signal });
    const data = await response.json().catch((caught) => {
      if (signal.aborted) throw caught;
      return null;
    });
    return response.ok && data === null ? null : { response, data };
  } catch (caught) {
    if (signal.aborted || (caught instanceof Error && caught.name === "AbortError")) throw caught;
    return null;
  }
}

/** Still being read or checked, or about to be tried again by the server itself. */
export function stillWorking(record: UploadRecord) {
  return record.working ?? ["pending", "processing"].includes(record.state);
}

/** What this tab is having read, so a page the phone closed in the middle finds it again. */
export function readingKey(): string | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    return typeof kept?.key === "string" && Date.now() - kept.at < KEEP_MS ? kept.key : null;
  } catch {
    return null;
  }
}
function keepReading(key: string | null) {
  try {
    if (key) sessionStorage.setItem(KEY, JSON.stringify({ key, at: Date.now() }));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Without storage only a closed page starts over.
  }
}
export const forgetReading = () => keepReading(null);

/** `id`: the upload, once known. `failed`: it was read as far as it will go, and this is why. */
export type SentWork = Reply & { id: string | null; failed?: string | null };

async function follow(
  key: string,
  signal: AbortSignal,
  onPagesRead: (pages: number) => void,
  first: Reply | null,
  send: (() => Promise<Reply | null>) | null,
): Promise<SentWork | null> {
  let reply = first;
  let heard = Date.now();
  let sends = 0;
  for (;;) {
    if (reply) heard = Date.now();
    else {
      if (Date.now() - heard > LOST_MS) throw new FriendlyError(CONNECTION_MESSAGE);
      await pause(LOOK_MS, signal);
      reply = await ask(`/api/learning/kid/uploads/sent/${encodeURIComponent(key)}`, signal);
      if (reply && reply.response.status >= 500) reply = null;
      if (reply?.response.status !== 404) continue;
      heard = Date.now();
      // It never arrived. A photo that does not get through three more times is not going to on this connection.
      if (!send) return null;
      if (++sends > 3) throw new FriendlyError(CONNECTION_MESSAGE);
      const again = await send();
      if (again && !again.response.ok && !busy(again)) return { ...again, id: null };
      if (again?.response.ok && !again.data?.state)
        return { ...again, id: again.response.headers.get("X-Sidekick-Upload-Id") };
      reply = again && !busy(again) ? again : null;
      continue;
    }
    if (!reply.response.ok) return { ...reply, id: null };
    const record = reply.data as UploadRecord;
    if (typeof record.pagesRead === "number") onPagesRead(record.pagesRead);
    if (record.extraction) return { ...reply, data: record.extraction, id: record.id };
    if (!stillWorking(record))
      return { ...reply, id: record.id, failed: record.error?.message ?? null };
    await pause(LOOK_MS, signal);
    reply = await ask(`/api/learning/kid/uploads/${record.id}`, signal);
    if (reply && reply.response.status >= 500) reply = null;
  }
}

const busy = (reply: Reply) => reply.response.status === 409 && reply.data?.error?.code === "upload_busy";

/** Send a photo or a PDF and wait until it is read. */
export async function sendWork(file: File, signal: AbortSignal, onPagesRead: (pages: number) => void): Promise<SentWork> {
  const pdf = file.type === "application/pdf";
  const key = crypto.randomUUID();
  const send = () => {
    const body = new FormData();
    body.append("file", file);
    return ask(pdf ? "/api/learning/kid/uploads" : "/api/extract", signal, {
      method: "POST",
      body,
      headers: { "Idempotency-Key": key },
    });
  };
  // Nothing has been sent yet, so there is nothing to wait for.
  if (!navigator.onLine) throw new FriendlyError(CONNECTION_MESSAGE);
  keepReading(key);
  const reply = await send();
  // A photo's reply is the page itself. A PDF's is a record to follow until its pages are in it.
  if (reply && !busy(reply) && !(pdf && reply.response.ok))
    return { ...reply, id: reply.response.headers.get("X-Sidekick-Upload-Id") };
  return (await follow(key, signal, onPagesRead, reply && !busy(reply) ? reply : null, send))!;
}

/** The page this tab was having read before it was closed or refreshed. null when it never arrived. */
export function resumeWork(key: string, signal: AbortSignal, onPagesRead: (pages: number) => void) {
  return follow(key, signal, onPagesRead, null, null);
}

/** Wait until every answer on a page that was read is checked, or `limit` passes. `gone`: a parent deleted the page
 * meanwhile. `stopped`: the checking gave up on our side before it was through, and this is what to say. */
export async function waitForChecks(id: string, signal: AbortSignal, limit: number) {
  const started = Date.now();
  let answers: UploadRecord["answers"];
  let work: UploadRecord["work"];
  while (Date.now() - started < limit) {
    const look = await ask(`/api/learning/kid/uploads/${id}`, signal);
    const record = look?.data as UploadRecord | null | undefined;
    if (Array.isArray(record?.answers)) answers = record.answers;
    if (Array.isArray(record?.work)) work = record.work;
    if (look && look.response.status < 500 && (!look.response.ok || !stillWorking(record!)))
      return { answers, work, done: true, gone: look.response.status === 404, stopped: (look.response.ok && record?.error) || null };
    await pause(LOOK_MS, signal);
  }
  return { answers, work, done: false, gone: false, stopped: null };
}

/** Have a page that stopped halfway checked to the end. What was checked is kept. false when that could not be asked. */
export async function checkAgain(id: string, signal: AbortSignal) {
  const reply = await ask(`/api/learning/kid/uploads/${id}/retry`, signal, { method: "POST" });
  return !!reply && (reply.response.ok || busy(reply));   // busy: it is being checked already
}
