// Where a parent was when parent mode locked by itself, so the PIN page can take them back there. It is kept in this
// tab only, holds nothing but the page's own address (ids, never a name), and is forgotten when they leave on purpose.
const KEY = "sidekick-parent-place";
const KEEP_MS = 12 * 60 * 60 * 1000;

export type ParentPlace = {
  path: string;
  // True when parent mode locked because nobody had used it for a while.
  away: boolean;
};

/** Pages that are part of parent mode. The PIN page is its door, not a room inside. */
export function insideParent(pathname: string) {
  return pathname.startsWith("/parent/") && !pathname.startsWith("/parent/unlock");
}

/** `expiresAt`: when parent mode would have locked by itself, in the server's seconds. */
export function keepPlace(expiresAt: number | null | undefined) {
  const { pathname, search } = window.location;
  if (!insideParent(pathname)) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ path: pathname + search, at: Date.now(), expiresAt: expiresAt ?? null }));
  } catch {
    // Without storage the PIN opens the first page of the portal, as it always did.
  }
}

export function forgetPlace() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}

export function readPlace(): ParentPlace | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (typeof kept?.path !== "string" || !(Date.now() - kept.at < KEEP_MS)) return null;
    const place = new URL(kept.path, window.location.origin);
    if (place.origin !== window.location.origin || !insideParent(place.pathname)) return null;
    return {
      path: place.pathname + place.search,
      away: typeof kept.expiresAt === "number" && kept.expiresAt * 1000 <= Date.now() + 2000,
    };
  } catch {
    return null;
  }
}
