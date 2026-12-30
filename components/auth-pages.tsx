"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { api, errorMessage } from "@/lib/account-api";
import type { SessionView } from "@/lib/account-types";
import { useAccountSession } from "./account-session";
import { AccountShell, FormError } from "./account-ui";
import { GoogleAuthButton, googleAuthError } from "./google-auth";
import { RecoveryEmailPage } from "./email-account-pages";
import { clearTour } from "./tour";

export function AuthPage({ signup = false }: { signup?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [passwordSignup, setPasswordSignup] = useState(true);
  const { accept, checking } = useAccountSession();
  const router = useRouter();
  // Whoever signs in next may be another family in this browser: a tour the last one skipped or
  // finished is not theirs, however that sign-in ended.
  useEffect(clearTour, []);
  useEffect(() => {
    setError(
      googleAuthError(new URLSearchParams(window.location.search).get("googleError")),
    );
  }, []);
  useEffect(() => {
    if (checking) return;
    const controller = new AbortController();
    void api<{ google: boolean }>("/api/auth/providers", {
      signal: controller.signal,
    })
      .then((providers) => {
        if (!controller.signal.aborted) setGoogleAvailable(providers.google);
      })
      .catch(() => undefined);
    void api<{ passwordSignup: boolean }>("/api/auth/capabilities", { signal: controller.signal })
      .then((capabilities) => { if (!controller.signal.aborted) setPasswordSignup(capabilities.passwordSignup); })
      .catch(() => undefined);
    return () => controller.abort();
  }, [checking]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Read from the form itself: on a slow phone a parent can start typing before the page is ready, and what they
    // typed must not be wiped when it is.
    const typed = new FormData(event.currentTarget);
    const email = String(typed.get("email") ?? "");
    const password = String(typed.get("password") ?? "");
    setBusy(true);
    setError(null);
    try {
      const session = await api<SessionView>(
        `/api/auth/${signup ? "signup" : "login"}`,
        { method: "POST", body: { email, password } },
      );
      accept(session, true);
      router.replace(session.verificationRequired ? "/verify-email" : "/profiles");
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AccountShell>
      <div className="auth-layout">
        <div className="auth-story">
          <p className="account-eyebrow">LITTLE STEPS. BIG POSSIBILITIES.</p>
          <h1>
            A sidekick for them.
            <br />
            <span>A clearer view for you.</span>
          </h1>
          <p>One parent account. A space for every little learner.</p>
          <img
            src="/sidekick-mascot.svg"
            width="180"
            height="180"
            alt="Two friendly puzzle pieces"
          />
        </div>
        <section className="account-card auth-card">
          <div className="account-section-icon">
            <ShieldCheck size={24} aria-hidden="true" />
          </div>
          <h2>{signup ? "Let’s get your family started." : "Welcome back."}</h2>
          <p>
            {signup
              ? "Create your parent account, then add your children."
              : "Log in to choose who’s learning today."}
          </p>
          {googleAvailable && (
            <div className="auth-google-option">
              <GoogleAuthButton
                disabled={busy}
                onError={setError}
                onBusyChange={setBusy}
              />
              {(!signup || passwordSignup) && <div className="auth-divider">
                <span>or use your email</span>
              </div>}
            </div>
          )}
          {(!signup || passwordSignup) ? <form onSubmit={submit}>
            <label htmlFor="account-email">Email</label>
            <input
              id="account-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              name="email"
            />
            <label htmlFor="account-password">Password</label>
            <input
              id="account-password"
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              required
              maxLength={128}
              name="password"
            />
            {signup && (
              <p className="field-help">
                Use at least 12 characters. You’ll make a separate PIN for
                parent mode.
              </p>
            )}
            <FormError message={error} />
            <button className="button primary" disabled={busy}>
              {busy ? "One moment…" : signup ? "Create account" : "Log in"}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form> : <><p>Create your family’s account with Google. You’ll choose a separate parent PIN next.</p><FormError message={error} /></>}
          {!signup && (
            <Link
              href="/forgot-password"
              className="account-link"
              prefetch={false}
            >
              Forgot password?
            </Link>
          )}
          <p className="auth-switch">
            {signup ? "Already have an account?" : "New to Sidekick?"}{" "}
            <Link href={signup ? "/login" : "/signup"} prefetch={false}>
              {signup ? "Log in" : "Create an account"}
            </Link>
          </p>
        </section>
      </div>
    </AccountShell>
  );
}

export function RecoveryPage() {
  return <RecoveryEmailPage />;
}
