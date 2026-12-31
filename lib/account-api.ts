"use client";

let csrf: string | null = null;
let csrfRequest: Promise<string> | null = null;
const pending = new Set<AbortController>();

export const CONNECTION_MESSAGE =
  "Sidekick couldn’t connect. Check your connection and try again.";
const OUR_SIDE =
  "Something went wrong on our end. Please try again in a few minutes.";

/** An error with words written for a family. Only these are ever shown as they are. */
export class FriendlyError extends Error {}

export class APIError extends FriendlyError {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** What to say about a reply that was not OK. The server's own sentence, when it sent one for families; never a
    list, an object, a web page or a note meant for whoever runs the server. */
export function serverMessage(
  data: unknown,
  status: number,
  fallback = status >= 500 ? OUR_SIDE : "Something went wrong. Please try again.",
): string {
  const error = (data as { error?: { code?: unknown; message?: unknown } } | null)?.error;
  const code = typeof error?.code === "string" ? error.code : "";
  if (/config|origin_mismatch|^database_not_ready$/.test(code)) return OUR_SIDE;
  const words = typeof error?.message === "string" ? error.message.trim() : "";
  if (words && words.length <= 300 && !/[{}]|<[a-z!/]|\[object/i.test(words)) return words;
  return fallback;
}

export function clearPrivateRequests() {
  for (const controller of pending) controller.abort();
  pending.clear();
}

export function clearCSRF() {
  csrf = null;
  csrfRequest = null;
}

async function csrfToken() {
  if (csrf) return csrf;
  if (!csrfRequest) {
    csrfRequest = fetch("/api/auth/csrf", {
      credentials: "same-origin",
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok)
          throw new APIError(
            response.status,
            "csrf_unavailable",
            CONNECTION_MESSAGE,
          );
        const data = await response.json();
        csrf = data.csrfToken;
        return data.csrfToken as string;
      })
      .finally(() => {
        csrfRequest = null;
      });
  }
  return csrfRequest;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const controller = new AbortController();
  const outerSignal = init.signal;
  // Keep the caller linked after response headers arrive: aborting a profile's
  // request must also abort a response body that is still streaming.
  const signal =
    outerSignal && typeof AbortSignal.any === "function"
      ? AbortSignal.any([controller.signal, outerSignal])
      : controller.signal;
  if (outerSignal && typeof AbortSignal.any !== "function") {
    const abort = () => controller.abort(outerSignal.reason);
    if (outerSignal.aborted) abort();
    else outerSignal.addEventListener("abort", abort, { once: true });
  }
  pending.add(controller);
  try {
    const headers = new Headers(init.headers);
    const method = (init.method || "GET").toUpperCase();
    if (!["GET", "HEAD", "OPTIONS"].includes(method))
      headers.set("X-CSRF-Token", await csrfToken());
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    return await fetch(path, {
      ...init,
      headers,
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
  } finally {
    pending.delete(controller);
  }
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
  again = false,
): Promise<T> {
  const response = await apiFetch(path, {
    method: options.method,
    signal: options.signal,
    ...(options.body !== undefined
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(options.body),
        }
      : {}),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (data?.error?.code === "csrf_failed" && !again) {
      // The server turned this down before doing anything with it, because the page's token was old. Ask with a new one.
      clearCSRF();
      return api<T>(path, options, true);
    }
    if (
      path !== "/api/auth/session" &&
      [
        "unauthenticated",
        "parent_required",
        "kid_required",
        "profile_changed",
      ].includes(data?.error?.code)
    ) {
      window.dispatchEvent(new Event("sidekick-auth-recheck"));
    }
    throw new APIError(
      response.status,
      typeof data?.error?.code === "string" ? data.error.code : "request_failed",
      serverMessage(data, response.status),
    );
  }
  // A page of something else with a good status, such as a wifi sign-in page, is not our reply.
  if (data === null) throw new TypeError("Not a Sidekick reply");
  return data as T;
}

/** What to show for anything that went wrong. Text from the browser or from code is never shown. */
export function errorMessage(error: unknown) {
  if (error instanceof FriendlyError) return error.message;
  if (error instanceof Error && error.name === "AbortError") return "Please try again.";
  return CONNECTION_MESSAGE;
}
