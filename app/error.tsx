"use client";

import { QuietPage } from "@/components/account-session";

/** A page that could not be drawn. The reason is for the server's log, never for the family. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <QuietPage title="Something went wrong here.">
      <p>You did nothing wrong. Try again, or go back to the start.</p>
      <button
        className="button primary"
        onClick={() => {
          // Sidekick was updated while this page was open, and a part of the old one is gone. A fresh page has the new one.
          if (error instanceof Error && /chunk|dynamically imported/i.test(`${error.name} ${error.message}`))
            window.location.reload();
          else retry();
        }}
      >
        Try again
      </button>
      {/* A full load on purpose: whatever broke in this page is left behind. */}
      <a className="text-button" href="/">
        Go to the start
      </a>
    </QuietPage>
  );
}
