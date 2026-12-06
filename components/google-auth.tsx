"use client";

import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/account-api";

export function googleAuthError(code: string | null) {
  if (!code) return null;
  const messages: Record<string, string> = {
    cancelled: "Google sign-in was cancelled. You can try again whenever you’re ready.",
    expired: "That Google sign-in expired. Please start again.",
    account_exists:
      "You already have a Sidekick account with this email. Log in with your password, then connect Google in Family and settings.",
    account_mismatch:
      "Choose the Google account connected to this Sidekick account and try again.",
    profile_changed:
      "Your Sidekick profile changed while Google was open. Please start again.",
    failed: "Google sign-in couldn’t finish. Please try again.",
  };
  return messages[code] || messages.failed;
}

export function GoogleAuthButton({
  intent = "signin",
  children = "Continue with Google",
  disabled = false,
  onError,
  onBusyChange,
}: {
  intent?: "signin" | "link" | "pin";
  children?: React.ReactNode;
  disabled?: boolean;
  onError: (message: string | null) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    return () => request.abort();
  }, []);

  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setBusy(false);
      onBusyChange?.(false);
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [onBusyChange]);

  async function start() {
    const signal = controller.current?.signal;
    if (disabled || busy || !signal || signal.aborted) return;
    setBusy(true);
    onBusyChange?.(true);
    onError(null);
    try {
      const result = await api<{ authorizationUrl: string }>(
        "/api/auth/google/start",
        { method: "POST", body: { intent }, signal },
      );
      if (!signal.aborted) window.location.assign(result.authorizationUrl);
    } catch (caught) {
      if (signal.aborted) return;
      onError(errorMessage(caught));
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return (
    <button
      className="google-auth-button"
      type="button"
      disabled={disabled || busy}
      onClick={() => void start()}
    >
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.7c3.9-3.6 6-8.8 6-15.1Z" />
        <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.2c-1.8 1.2-4.1 2-6.8 2-5.3 0-9.8-3.6-11.4-8.4H5.7v5.4A20.4 20.4 0 0 0 24 44Z" />
        <path fill="#FBBC05" d="M12.6 27.5a12.2 12.2 0 0 1 0-7V15H5.7a20.4 20.4 0 0 0 0 18l6.9-5.5Z" />
        <path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3l5.8-5.8A19.5 19.5 0 0 0 24 4 20.4 20.4 0 0 0 5.7 15l6.9 5.5C14.2 15.7 18.7 12.1 24 12.1Z" />
      </svg>
      {busy ? "Opening Google…" : children}
    </button>
  );
}
