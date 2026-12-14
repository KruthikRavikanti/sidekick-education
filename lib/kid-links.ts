/** Where a child's page for one upload lives: what Sidekick read, its lesson and its game, all together. */
export function uploadPage(uploadId: string | null | undefined): string | null {
  return uploadId ? `/kid/homework?upload=${encodeURIComponent(uploadId)}` : null;
}

/** A game run's own address, remembering the upload page to come back to when there is one. */
export function gamePage(runId: string, uploadId: string | null | undefined): string {
  const path = `/kid/games/${encodeURIComponent(runId)}`;
  return uploadId ? `${path}?upload=${encodeURIComponent(uploadId)}` : path;
}
