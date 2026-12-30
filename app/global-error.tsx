"use client";

import "./globals.css";
import { useEffect } from "react";

/** The last net: the whole app could not be drawn, so this page brings its own document and leans on nothing else. */
export default function GlobalError() {
  useEffect(() => {
    // The mask that hides a page while the session is checked must not hide this one.
    document.documentElement.removeAttribute("data-session-paused");
  }, []);
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#fff9f0", color: "#054a29", fontFamily: "Nunito, sans-serif" }}>
        <title>Sidekick</title>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, boxSizing: "border-box", textAlign: "center" }}>
          <img src="/sidekick-mascot.svg" width="150" height="108" alt="" />
          <h1 style={{ margin: 0, font: "600 36px/1.15 Fredoka, Nunito, sans-serif" }}>Something went wrong here.</h1>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>You did nothing wrong. Try again in a moment.</p>
          <button
            onClick={() => window.location.assign("/")}
            style={{ marginTop: 10, padding: "16px 34px", border: 0, borderRadius: 999, background: "#054a29", color: "#fff9f0", font: "600 20px/1.2 Fredoka, Nunito, sans-serif", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
