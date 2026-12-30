import { api, APIError } from "./account-api";
import type { GameSuggestionData } from "./game-types";
import type { LessonSuggestionData } from "./lesson-types";

/** The lesson and the game made from one upload, as their cards on the results page show them. */
export type PageExtras = { lesson: LessonSuggestionData | null; game: GameSuggestionData | null };
/** How each is going: being made, here, or not coming for this page. */
export type Making = Record<keyof PageExtras, "making" | "ready" | "none">;

const LOOK_AGAIN_MS = 3000;
// Both usually take one to three minutes. Past this the results open anyway, and their cards keep looking.
const WAIT_MS = 8 * 60_000;
// A phone that slept, or a server that is restarting, gets this many more looks.
const MISSES = 10;

function pause(ms: number, signal: AbortSignal) {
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

async function follow<T extends LessonSuggestionData | GameSuggestionData>(
  kind: "lessons" | "games",
  uploadId: string,
  signal: AbortSignal,
  onLook: (state: Making["lesson"]) => void,
): Promise<T | null> {
  const started = Date.now();
  let asked = false;
  let misses = 0;
  for (;;) {
    let card: T | null = null;
    let coming = true;
    try {
      card = await api<T>(`/api/${kind}/kid/suggestion?uploadId=${encodeURIComponent(uploadId)}`, { signal });
      coming = card.state === "building" || card.reason === "analysis_pending";
      if (card.canRequest && !asked) {
        // Ask once for it to be made, as its card on the results page would.
        const { state, reason } = await api<{ state: string; reason?: string }>(`/api/${kind}/kid/request`, {
          method: "POST",
          body: { uploadId },
          signal,
        });
        asked = true;
        coming = state === "building" || state === "ready";
        // Why not, when there is a reason to tell: its card says so from the first moment.
        if (reason) card = { ...card, reason, canRequest: false } as T;
      }
      misses = 0;
    } catch (caught) {
      if (signal.aborted) throw caught;
      // The lesson and the game are extras: one that cannot be asked about never holds the page back.
      if ((caught instanceof APIError && caught.status < 500) || ++misses > MISSES) coming = false;
    }
    onLook(coming ? "making" : card?.state === "ready" ? "ready" : "none");
    if (!coming || Date.now() - started > WAIT_MS) return card;
    await pause(LOOK_AGAIN_MS, signal);
  }
}

/** Have the lesson and the game made from an upload, and wait until each is here or is not coming. `onChange` hears
    how they are going while at least one is still being made. */
export async function waitForExtras(
  uploadId: string,
  signal: AbortSignal,
  onChange: (making: Making) => void,
): Promise<PageExtras> {
  const now: Partial<Making> = {};
  const look = (key: keyof Making) => (state: Making["lesson"]) => {
    now[key] = state;
    if (now.lesson && now.game && (now.lesson === "making" || now.game === "making"))
      onChange({ lesson: now.lesson, game: now.game });
  };
  const [lesson, game] = await Promise.all([
    follow<LessonSuggestionData>("lessons", uploadId, signal, look("lesson")),
    follow<GameSuggestionData>("games", uploadId, signal, look("game")),
  ]);
  return { lesson, game };
}
