import { APIError } from "./account-api";
import { pause } from "./send-work";

/** Does something the child has already earned, such as saving a finished game, through a dropped connection: tried
    again every few seconds until it gets through, or for `limit` at most. A real answer from Sidekick ends it. */
export async function keepTrying<T>(what: () => Promise<T>, signal: AbortSignal, limit = 5 * 60_000): Promise<T> {
  const started = Date.now();
  for (;;) {
    try {
      return await what();
    } catch (caught) {
      const answered = caught instanceof APIError && caught.status < 500;
      if (signal.aborted || answered || Date.now() - started > limit) throw caught;
      await pause(3000, signal);
    }
  }
}
