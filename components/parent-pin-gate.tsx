"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";
import { api, errorMessage } from "@/lib/account-api";
import type { PinGate, SessionView } from "@/lib/account-types";
import { forgetPlace, readPlace, type ParentPlace } from "@/lib/parent-place";
import { RequireMode, useAccountSession } from "./account-session";
import { AccountShell, FormError, FormSuccess } from "./account-ui";
import { GoogleAuthButton, googleAuthError } from "./google-auth";

/** How long PIN entry stays closed, in plain words that count down by themselves. */
function LockedNote({ until, onOpen }: { until: number; onOpen: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.ceil((until - now) / 1000);
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);
  useEffect(() => {
    if (left <= 0) onOpen();
  }, [left <= 0, onOpen]);
  const minutes = Math.ceil(left / 60);
  const time = new Date(until).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return (
    <div className="pin-locked" role="status">
      <strong>Too many wrong PINs.</strong>
      <p>
        {left > 60
          ? `You can try again in about ${minutes} minutes, at ${time}.`
          : "You can try again in less than a minute."}
      </p>
    </div>
  );
}

function PinContent() {
  const { session, accept, notice, reconnecting } = useAccountSession();
  const router = useRouter();
  const [gate, setGate] = useState<PinGate | null>(null);
  const [reset, setReset] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  // When PIN entry opens again, by this device's clock.
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [place, setPlace] = useState<ParentPlace | null>(null);
  const showGate = useCallback((next: PinGate) => {
    setGate(next);
    setLockedUntil(next.lockedSeconds ? Date.now() + next.lockedSeconds * 1000 : null);
  }, []);
  const unlocked = useCallback(() => {
    setLockedUntil(null);
    setError(null);
  }, []);
  useEffect(() => {
    // Read after the first paint: the server cannot know what this tab remembers.
    setPlace(readPlace());
  }, []);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const params = new URLSearchParams(window.location.search);
    setReset(params.get("reset") === "1");
    setError(googleAuthError(params.get("googleError")));
    if (params.get("google") === "linked")
      setMessage("Google is connected. Enter your parent PIN to continue.");
    else if (params.get("google") === "verified")
      setMessage("Google account verified. Choose your new parent PIN.");
    (async () => {
      if (session?.mode === "parent")
        accept(
          await api<SessionView>("/api/session/picker", {
            method: "POST",
            signal: controller.signal,
          }),
        );
      const next = await api<PinGate>("/api/parent/gate", {
        signal: controller.signal,
      });
      if (!active) return;
      showGate(next);
      // What went wrong before (such as no connection) is over. What Google said is still news.
      if (!params.get("googleError")) setError(null);
    })().catch((caught) => {
      if (active) setError(errorMessage(caught));
    });
    return () => {
      active = false;
      controller.abort();
    };
    // Without a gate yet, look again once Sidekick is back.
  }, [accept, showGate, !gate && reconnecting]);

  const setup = gate?.pinSetupRequired || false;
  const needsGoogle =
    (setup || reset) && gate && !gate.hasPassword && gate.googleReauthRequired;
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    if ((setup || reset) && pin !== confirmPin) {
      setError("The PINs don’t match.");
      setBusy(false);
      return;
    }
    try {
      const path = setup ? "setup" : reset ? "reset" : "verify";
      const next = await api<SessionView>(`/api/parent/pin/${path}`, {
        method: "POST",
        body:
          setup || reset
            ? { ...(gate?.hasPassword ? { password } : {}), pin, confirmPin }
            : { pin },
      });
      accept(next);
      setPin("");
      setConfirmPin("");
      setPassword("");
      if (path === "verify") {
        const back = readPlace()?.path ?? "/parent/dashboard";
        forgetPlace();
        router.replace(back);
      } else {
        setReset(false);
        setMessage("PIN saved. Enter your new PIN to open parent mode.");
        showGate(await api<PinGate>("/api/parent/gate"));
      }
    } catch (caught) {
      setError(errorMessage(caught));
      // A wrong PIN is typed again. A new PIN stays while the password next to it is put right.
      if (!setup && !reset) setPin("");
      const next = await api<PinGate>("/api/parent/gate").catch(() => null);
      if (next) showGate(next);
    } finally {
      setBusy(false);
    }
  }

  const locked = !!gate && !setup && !reset && lockedUntil !== null;
  const byGoogle = !!gate && !gate.hasPassword;
  function openReset() {
    setReset(true);
    setError(null);
    setMessage(null);
    setPin("");
    setConfirmPin("");
  }

  return (
    <AccountShell backHref="/profiles">
      <section
        className="account-card pin-card"
        data-tour={!gate || needsGoogle ? undefined : setup || reset ? "pin-new" : "pin"}
      >
        <div className="account-section-icon">
          <ShieldCheck size={26} aria-hidden="true" />
        </div>
        <p className="account-eyebrow">A SPACE JUST FOR PARENTS</p>
        <h1>
          {setup
            ? "Create your parent PIN."
            : reset
              ? "Reset your parent PIN."
              : "Welcome, parent."}
        </h1>
        <p>
          {setup
            ? gate?.hasPassword
              ? "First, enter your account password. Then choose a 4 to 6 digit PIN."
              : "Choose a 4 to 6 digit PIN to keep parent mode private."
            : reset
              ? gate?.hasPassword
                ? "Enter your account password, then choose a PIN. It can be the same one."
                : "Check in with Google, then choose a PIN. It can be the same one."
              : place?.away
                ? "You were away for a while, so we locked this. Enter your PIN to pick up where you left off."
                : place && place.path !== "/parent/dashboard"
                  ? "Enter your PIN to pick up where you left off."
                  : "Enter your PIN to see your family’s learning journey."}
        </p>
        {gate ? (
          locked ? (
            <div className="pin-wait">
              <LockedNote until={lockedUntil} onOpen={unlocked} />
              <p>
                <b>Are you the parent?</b> You don’t have to wait.
              </p>
              <button type="button" className="button primary" onClick={openReset}>
                {byGoogle ? "Use Google" : "Use my password"}
                <KeyRound size={17} aria-hidden="true" />
              </button>
            </div>
          ) : needsGoogle ? (
            <div className="google-pin-verification">
              <p>This makes sure it’s really you. Then you can choose your PIN.</p>
              <GoogleAuthButton
                intent="pin"
                disabled={busy}
                onError={setError}
                onBusyChange={setBusy}
              >
                Verify with Google
              </GoogleAuthButton>
              <FormError message={error} />
            </div>
          ) : (
            <form onSubmit={submit}>
              {(setup || reset) && gate.hasPassword && (
                <>
                  <label htmlFor="pin-password">Account password</label>
                  <input
                    id="pin-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </>
              )}
              <label htmlFor="parent-pin">
                {setup || reset ? "New PIN" : "Parent PIN"}
              </label>
              <input
                id="parent-pin"
                className="pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                pattern="[0-9]{4,6}"
                minLength={4}
                maxLength={6}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              />
              {(setup || reset) && (
                <>
                  <label htmlFor="confirm-parent-pin">Confirm PIN</label>
                  <input
                    id="confirm-parent-pin"
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    pattern="[0-9]{4,6}"
                    minLength={4}
                    maxLength={6}
                    required
                    value={confirmPin}
                    onChange={(e) =>
                      setConfirmPin(e.target.value.replace(/\D/g, ""))
                    }
                  />
                  <p className="field-help">
                    4 to 6 digits. It can start with 0.
                  </p>
                </>
              )}
              <FormError message={error} />
              <FormSuccess
                message={message ?? (notice?.page === "/parent/unlock" && !error ? notice.text : null)}
              />
              <button className="button primary" disabled={busy}>
                {busy
                  ? "One moment…"
                  : setup
                    ? "Save parent PIN"
                    : reset
                      ? "Reset PIN"
                      : "Enter parent mode"}
                <LockKeyhole size={17} aria-hidden="true" />
              </button>
            </form>
          )
        ) : error ? (
          <FormError message={error} />
        ) : (
          <p role="status">One moment…</p>
        )}
        {gate && !setup && !locked && (
          <button
            className="text-button"
            onClick={() => {
              openReset();
              setReset(!reset);
            }}
          >
            {reset ? (
              <>
                <ChevronLeft size={15} aria-hidden="true" />
                Back to PIN
              </>
            ) : (
              "Forgot PIN?"
            )}
          </button>
        )}
      </section>
    </AccountShell>
  );
}

export function ParentPinGate() {
  return (
    <RequireMode>
      <PinContent />
    </RequireMode>
  );
}
