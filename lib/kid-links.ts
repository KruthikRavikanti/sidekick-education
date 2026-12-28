/** Where a child's page for one upload lives: what Sidekick read, its lesson and its game, all together. */
export function uploadPage(uploadId: string | null | undefined): string | null {
  return uploadId ? `/kid/homework?upload=${encodeURIComponent(uploadId)}` : null;
}

/** The same page while its lesson and game are still being made: opened again, it goes back to waiting for them. */
export function waitingPage(uploadId: string): string {
  return `${uploadPage(uploadId)}&wait=1`;
}

/** The upload this address is waiting for, or null. */
export function waitedUpload(): string | null {
  if (typeof window === "undefined" || window.location.pathname !== "/kid/homework") return null;
  const query = new URLSearchParams(window.location.search);
  return query.has("wait") ? query.get("upload") : null;
}

/** A game run's own address, remembering the upload page to come back to when there is one. */
export function gamePage(runId: string, uploadId: string | null | undefined): string {
  const path = `/kid/games/${encodeURIComponent(runId)}`;
  return uploadId ? `${path}?upload=${encodeURIComponent(uploadId)}` : path;
}

/** A lesson's own address. Opened from the home screen, its Back goes home instead of to the page it was made from. */
export function lessonPage(lessonId: string, from?: "home"): string {
  const path = `/kid/lessons/${encodeURIComponent(lessonId)}`;
  return from ? `${path}?from=${from}` : path;
}
