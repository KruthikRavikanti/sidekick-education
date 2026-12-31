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
      <body style={{ margin: 0, background: "#fff", color: "#0b2317", fontFamily: "Funnel Sans, sans-serif" }}>
        <title>Sidekick</title>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, boxSizing: "border-box", textAlign: "center" }}>
          <img src="/sidekick-mascot.svg" width="150" height="108" alt="" />
          <h1 style={{ margin: 0, font: "500 40px/1.08 Funnel Display, sans-serif", letterSpacing: "-0.03em" }}>Something went wrong here.</h1>
          <p style={{ margin: 0, fontSize: 18 }}>You did nothing wrong. Try again in a moment.</p>
          <button
            onClick={() => window.location.assign("/")}
            style={{ marginTop: 10, padding: "16px 34px", border: 0, borderRadius: 14, background: "#054a29", color: "#fff", font: "500 18px/1.2 Funnel Sans, sans-serif", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
