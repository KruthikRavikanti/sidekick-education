"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LockKeyhole, MailCheck } from "lucide-react";
import { api, clearCSRF, errorMessage } from "@/lib/account-api";
import { useAccountSession } from "./account-session";
import { AccountShell, FormError, FormSuccess } from "./account-ui";

function useEmailToken() {
  const [token, setToken] = useState("");
  useEffect(() => {
    function captureToken() {
      // Email links can arrive while this route is already open. A same-page
      // fragment navigation does not remount the React component.
      if (!window.location.hash) return;
      const value = new URLSearchParams(window.location.hash.slice(1)).get("token") || "";
      setToken(value);
      // Preserve Next's history state and keep bearer links out of later copied
      // addresses. An empty hash on Strict Mode's second effect keeps the token.
      window.history.replaceState(
        window.history.state, "", window.location.pathname + window.location.search,
      );
    }
    captureToken();
    window.addEventListener("hashchange", captureToken);
    return () => window.removeEventListener("hashchange", captureToken);
  }, []);
  return token;
}

export function RecoveryEmailPage() {
  const { checking } = useAccountSession();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await api<{ message: string }>("/api/auth/recovery", { method: "POST", body: { email } });
      setMessage(result.message);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }
  return (
    <AccountShell backHref="/login">
      <section className="account-card narrow-card">
        <div className="account-section-icon"><LockKeyhole size={24} aria-hidden="true" /></div>
        <h1>Reset your password.</h1>
        <p>Enter the email for your family’s account. We’ll send a link to choose a new password.</p>
        <form onSubmit={submit}>
          <label htmlFor="recovery-email">Account email</label>
          <input id="recovery-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
          <FormError message={error} />
          <FormSuccess message={message} />
          <button className="button primary" disabled={busy || checking}>{busy ? "One moment…" : "Send reset link"}</button>
        </form>
        <p className="field-help">If you signed up with Google, you can use Continue with Google on the login page.</p>
      </section>
    </AccountShell>
  );
}

export function ResetPasswordPage() {
  const { checking, refresh } = useAccountSession();
  const token = useEmailToken();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) { setError("The passwords don’t match."); return; }
    setBusy(true);
    try {
      await api("/api/auth/password/reset", { method: "POST", body: { token, newPassword: password } });
      clearCSRF();
      await refresh(false);
      setPassword("");
      setConfirm("");
      setSaved(true);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally { setBusy(false); }
  }
  return (
    <AccountShell backHref="/login">
      <section className="account-card narrow-card">
        <div className="account-section-icon"><LockKeyhole size={24} aria-hidden="true" /></div>
        <h1>{saved ? "Your password is saved." : "Choose a new password."}</h1>
        {saved ? <p>Sign in with your new password. Your parent PIN is unchanged.</p> : token ? (
          <form onSubmit={submit}>
            <label htmlFor="reset-password">New password</label>
            <input id="reset-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} />
            <label htmlFor="reset-confirm">Confirm new password</label>
            <input id="reset-confirm" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={confirm} onChange={(event) => setConfirm(event.target.value)} />
            <p className="field-help">Use at least 12 characters and a password you don’t use elsewhere.</p>
            <FormError message={error} />
            <button className="button primary" disabled={busy || checking}>{busy ? "Saving…" : "Save password"}</button>
          </form>
        ) : <p>Open the link in your reset email, or <Link href="/forgot-password">request a new link</Link>.</p>}
        {saved && <Link className="button primary account-button-link" href="/login">Back to login</Link>}
      </section>
    </AccountShell>
  );
}

export function VerifyEmailPage() {
  const token = useEmailToken();
  const { checking, session, refresh, logout } = useAccountSession();
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (checking || !session || session.mode === "kid") return;
    const controller = new AbortController();
    void api<{ email: string; verified: boolean }>("/api/auth/email/status", { signal: controller.signal })
      .then((status) => { if (!controller.signal.aborted && !token) { setEmail(status.email); setVerified(status.verified); } })
      .catch((caught) => { if (!controller.signal.aborted) setError(errorMessage(caught)); });
    return () => controller.abort();
  }, [checking, session?.mode, session?.version, token]);
  async function confirmEmail() {
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/email/verify", { method: "POST", body: { token } });
      setVerified(true);
      if (session) await refresh(false);
    } catch (caught) { setError(errorMessage(caught)); }
    finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/email/resend", { method: "POST" });
      setMessage("A new verification link is on its way. Check your inbox and spam folder.");
    } catch (caught) { setError(errorMessage(caught)); }
    finally { setBusy(false); }
  }
  return (
    <AccountShell backHref={verified ? "/profiles" : "/login"}>
      <section className="account-card narrow-card">
        <div className="account-section-icon"><MailCheck size={24} aria-hidden="true" /></div>
        <h1>{verified ? "Your email is verified." : "Verify your email."}</h1>
        <p>{verified ? "You can continue setting up your family." : email ? `We sent a verification link to ${email}. Confirm your email before adding children or uploading work.` : "Confirm your email address to finish setting up your account."}</p>
        <FormError message={error} />
        <FormSuccess message={message} />
        {verified ? <Link className="button primary account-button-link" href={session ? "/profiles" : "/login"}>Continue</Link>
          : token ? <button className="button primary" disabled={busy || checking} onClick={() => void confirmEmail()}>{busy ? "Verifying…" : "Verify email"}</button>
          : session ? <button className="button primary" disabled={busy || checking} onClick={() => void resend()}>{busy ? "Sending…" : "Resend verification email"}</button>
          : <Link className="button primary account-button-link" href="/login">Log in to resend</Link>}
        {session && !verified && <button className="text-button" disabled={busy} onClick={() => void logout()}>Use a different account</button>}
      </section>
    </AccountShell>
  );
}
