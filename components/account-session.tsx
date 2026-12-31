"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  api,
  APIError,
  clearCSRF,
  clearPrivateRequests,
  errorMessage,
} from "@/lib/account-api";
import type { SessionView } from "@/lib/account-types";
import { forgetPlace, insideParent, keepPlace } from "@/lib/parent-place";

interface SessionContextValue {
  session: SessionView | null;
  // True while a check that may change the page is running. A page already on screen stays there, hidden.
  checking: boolean;
  // Sidekick could not be reached and there is no page to keep: the first load, or parent mode that has to lock.
  connectionError: boolean;
  // A background check could not get through. The page stays as it is while Sidekick tries again.
  reconnecting: boolean;
  // Parent mode is open in another tab of this browser. It opens only in the tab where the PIN was entered.
  elsewhere: boolean;
  // One sentence for the page this tab goes to next, such as "Your new PIN is saved."
  notice: { page: string; text: string } | null;
  destination: string | null;
  accept: (
    session: SessionView | null,
    rotateCSRF?: boolean,
    destination?: string,
    notice?: string,
  ) => void;
  refresh: (lockParent?: boolean) => Promise<void>;
  toPicker: () => Promise<void>;
  // Close parent mode wherever it is open, and ask for the PIN in this tab.
  toPin: () => Promise<void>;
  chooseKid: (id: string) => Promise<void>;
  logout: () => Promise<void>;
  activity: () => void;
}
const SessionContext = createContext<SessionContextValue | null>(null);
const fingerprint = (session: SessionView | null) =>
  session
    ? `${session.mode}:${session.activeKidProfileId}:${session.version}:${session.verificationRequired}`
    : "signed-out";
function sessionDestination(session: SessionView | null) {
  if (!session) return "/login";
  if (session.verificationRequired) return "/verify-email";
  if (session.mode === "parent") return "/parent/dashboard";
  return session.mode === "kid" ? "/kid" : "/profiles";
}
const storageKey = "sidekick-session-change";
// A tab opened before an update still follows another tab into parent mode, with a full page load that leaves this
// mark. The new page must not lock the parent mode it came to join: that threw the parent out a moment after the PIN.
const followKey = "sidekick-follow-parent";
function following() {
  try {
    const since = Date.now() - Number(sessionStorage.getItem(followKey) ?? NaN);
    sessionStorage.removeItem(followKey);
    return since >= 0 && since < 10000;
  } catch {
    return false;
  }
}
// Tabs ask each other here whether one of them has parent mode open. Tabs from before an update do not listen.
const parentChannel = "sidekick-parent";
/** Whether another tab says it has parent mode open. A tab that is gone, or asleep on a phone, says nothing. */
function parentInAnotherTab() {
  if (typeof BroadcastChannel === "undefined") return Promise.resolve(false);
  return new Promise<boolean>((resolve) => {
    const ask = new BroadcastChannel(parentChannel);
    const answer = (yes: boolean) => {
      clearTimeout(timer);
      ask.close();
      resolve(yes);
    };
    const timer = setTimeout(() => answer(false), 400);
    ask.onmessage = (event) => {
      if (event.data === "here") answer(true);
    };
    ask.postMessage("anyone?");
  });
}
function pausePrivateUI() {
  document.documentElement.setAttribute("data-session-paused", "true");
}
// A check that hears nothing for this long counts as not getting through.
const CHECK_MS = 10_000;
const SWITCH_MS = 20_000;
const within = (ms: number) =>
  typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(ms) : undefined;
// How soon to try again after a check that did not get through, then after the next one, and so on.
const RETRY_MS = [1500, 3000, 5000, 10_000];

export function AccountSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<SessionView | null>(null);
  const [checking, setChecking] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [elsewhere, setElsewhere] = useState(false);
  const [notice, setNotice] = useState<SessionContextValue["notice"]>(null);
  const [destination, setDestination] = useState<string | null>(null);
  // Counts finished checks, so the page is shown again after each one, also when nothing changed.
  const [settled, setSettled] = useState(0);
  const sessionRef = useRef<SessionView | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const generation = useRef(0);
  const initializing = useRef(true);
  const followed = useRef<boolean | null>(null);
  const lastInteraction = useRef(0);
  // Parent mode was opened with the PIN in this tab.
  const owner = useRef(false);
  // Parent mode has to lock, and no check has got through to do it yet.
  const lockPending = useRef(false);
  const switching = useRef(false);
  const failures = useRef(0);
  const retry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const router = useRouter();

  const tellTabs = useCallback(() => {
    // Only a nonce leaves this tab. Account, profile and learning data stay in memory.
    channel.current?.postMessage("changed");
    try {
      localStorage.setItem(storageKey, `${Date.now()}:${Math.random()}`);
    } catch {}
  }, []);
  const connected = useCallback(() => {
    clearTimeout(retry.current);
    failures.current = 0;
    setReconnecting(false);
    setWaiting(false);
    setConnectionError(false);
  }, []);

  const accept = useCallback(
    (
      next: SessionView | null,
      rotateCSRF = false,
      target?: string,
      words?: string,
    ) => {
      generation.current += 1;
      initializing.current = false;
      lockPending.current = false;
      owner.current = next?.mode === "parent";
      clearPrivateRequests();
      if (rotateCSRF) clearCSRF();
      if (!next) forgetPlace();
      sessionRef.current = next;
      setSession(next);
      setElsewhere(false);
      setChecking(false);
      connected();
      setDestination(target || sessionDestination(next));
      setNotice(target && words ? { page: target, text: words } : null);
      tellTabs();
    },
    [connected, tellTabs],
  );

  const synchronize = useCallback(
    async (lockParent = false, blocking = true) => {
      // This tab is changing the session itself, and will say what it changed to.
      if (switching.current) return;
      clearTimeout(retry.current);
      const ticket = ++generation.current;
      const known = sessionRef.current;
      // Kept until a check gets through, so a check that takes over from this one still locks.
      if (lockParent) lockPending.current = true;
      const mustLockParent = initializing.current || lockPending.current;
      if (blocking) {
        // Hidden, not taken down: when nothing changed, everything on the page is still there.
        pausePrivateUI();
        setChecking(true);
      }
      try {
        let next = await api<SessionView>("/api/auth/session", {
          signal: known ? within(CHECK_MS) : undefined,
        });
        // A superseded check must never mutate the session after its caller left.
        if (ticket !== generation.current) return;
        const parent = next.mode === "parent" && !next.verificationRequired;
        // A page that was just opened locks parent mode, so a refresh always asks for the PIN again. But a second tab,
        // or a child refreshing theirs, must not throw the parent out of the tab they are using.
        const lockedParent =
          mustLockParent &&
          parent &&
          !(initializing.current && (await parentInAnotherTab()));
        if (ticket !== generation.current) return;
        if (lockedParent)
          next = await api<SessionView>("/api/session/picker", {
            method: "POST",
          });
        if (ticket !== generation.current) return;
        initializing.current = false;
        lockPending.current = false;
        connected();
        if (parent && !lockedParent && !owner.current) {
          // The PIN was entered in another tab. A child may be at this one, so it never turns into the parent's pages,
          // and it leaves parent mode alone: locking it here would throw the parent out of the other tab.
          clearPrivateRequests();
          setElsewhere(true);
          setChecking(false);
          return;
        }
        if (next.mode !== "parent") {
          // Parent mode ended without the parent asking this tab to leave it, so the PIN page can bring them back.
          if (owner.current || lockedParent)
            keepPlace(known?.mode === "parent" ? known.parentExpiresAt : null);
          owner.current = false;
        }
        if (fingerprint(known) !== fingerprint(next)) {
          clearPrivateRequests();
          setDestination(
            next.verificationRequired
              ? "/verify-email"
              : lockedParent ||
                  (known?.mode === "parent" && next.mode === "picker")
                ? "/parent/unlock"
                : sessionDestination(next),
          );
        }
        sessionRef.current = next;
        setSession(next);
        setElsewhere(false);
        setChecking(false);
        if (lockedParent) tellTabs();
      } catch (error) {
        if (ticket !== generation.current) return;
        if (error instanceof APIError && error.status === 401) {
          initializing.current = false;
          lockPending.current = false;
          owner.current = false;
          // Already signed out: nothing private is in flight, and a background
          // check (window focus or the poll) must not cancel a sign-in the
          // person just started, such as Continue with Google.
          if (known !== null) {
            clearPrivateRequests();
            clearCSRF();
          }
          forgetPlace();
          sessionRef.current = null;
          setSession(null);
          setElsewhere(false);
          setChecking(false);
          connected();
          return;
        }
        // The check did not get through. That says nothing about who is signed in, so what is on the page stays, and
        // Sidekick keeps trying. Only parent mode that has to lock is taken off the screen, connection or not.
        const mustHide =
          known?.mode === "parent" &&
          (mustLockParent ||
            (known.parentExpiresAt ?? 0) * 1000 <= Date.now());
        if (mustHide) {
          if (owner.current) keepPlace(known.parentExpiresAt);
          clearPrivateRequests();
          setSession(null);
        }
        setChecking(false);
        setConnectionError(!known || mustHide);
        setReconnecting(true);
        const wait =
          RETRY_MS[Math.min(failures.current, RETRY_MS.length - 1)];
        failures.current += 1;
        retry.current = setTimeout(() => void synchronize(false, false), wait);
      } finally {
        if (ticket === generation.current) setSettled((count) => count + 1);
      }
    },
    [connected, tellTabs],
  );

  useEffect(() => {
    // Another tab changed something. The page stays hidden until this one knows what.
    const changed = () => {
      clearCSRF();
      void synchronize();
    };
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("sidekick-session");
      channel.current.onmessage = changed;
    }
    let open: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      open = new BroadcastChannel(parentChannel);
      open.onmessage = (event) => {
        if (event.data === "anyone?" && owner.current) open?.postMessage("here");
      };
    }
    const storage = (event: StorageEvent) => {
      if (event.key === storageKey) changed();
    };
    const check = () => {
      // A native camera/file picker also restores focus. Keep that child's
      // preview unless the server reports an actual session/profile change.
      if (document.visibilityState === "visible")
        void synchronize(false, false);
    };
    const back = () => {
      if (sessionRef.current?.mode !== "parent")
        void synchronize(false, false);
      else if (insideParent(window.location.pathname))
        // Back and forward move freely inside parent mode.
        void synchronize(false, false);
      else {
        // Leaving parent mode locks it.
        forgetPlace();
        owner.current = false;
        void synchronize(true);
      }
    };
    const show = (event: PageTransitionEvent) => {
      if (event.persisted) void synchronize(true);
    };
    const hide = () => {
      if (sessionRef.current?.mode === "parent" && owner.current)
        keepPlace(sessionRef.current.parentExpiresAt);
      generation.current += 1;
      clearTimeout(retry.current);
      pausePrivateUI();
      clearPrivateRequests();
    };
    const authorizationChanged = () => {
      void synchronize(false);
    };
    window.addEventListener("storage", storage);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("popstate", back);
    window.addEventListener("pageshow", show);
    window.addEventListener("pagehide", hide);
    window.addEventListener("sidekick-auth-recheck", authorizationChanged);
    // A fresh document never restores a parent unlock from browser history or a reload.
    followed.current ??= following();
    if (followed.current) initializing.current = false;
    void synchronize(!followed.current);
    const poll = setInterval(check, 15000);
    return () => {
      generation.current += 1;
      clearPrivateRequests();
      clearInterval(poll);
      clearTimeout(retry.current);
      channel.current?.close();
      open?.close();
      window.removeEventListener("storage", storage);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("popstate", back);
      window.removeEventListener("pageshow", show);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("sidekick-auth-recheck", authorizationChanged);
    };
  }, [synchronize]);

  useEffect(() => {
    // Remove the history-cache mask only after the checked session has rendered.
    if (!checking)
      document.documentElement.removeAttribute("data-session-paused");
  }, [checking, session, connectionError, elsewhere, settled]);

  useEffect(() => {
    if (!reconnecting) return;
    // A link followed now would leave Sidekick for the browser's own "no internet" page, and lose what is on this one.
    const stay = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (
        !(link instanceof HTMLAnchorElement) ||
        link.origin !== window.location.origin ||
        link.target === "_blank" ||
        event.metaKey ||
        event.ctrlKey
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      setWaiting(true);
    };
    document.addEventListener("click", stay, true);
    return () => document.removeEventListener("click", stay, true);
  }, [reconnecting]);

  useEffect(() => {
    if (session?.mode !== "parent" || !session.parentExpiresAt) return;
    const remaining = Math.max(
      1000,
      session.parentExpiresAt * 1000 - Date.now(),
    );
    const timeout = setTimeout(() => {
      void synchronize(false);
    }, remaining);
    return () => clearTimeout(timeout);
  }, [session?.mode, session?.parentExpiresAt, synchronize]);

  // Leaving a page for the profiles or a child. Until Sidekick has said yes, the page stays as it was, so a tap with
  // no connection loses nothing and the page can say what happened.
  const change = useCallback(
    async (path: string, page: string, body?: unknown, keep = false) => {
      switching.current = true;
      generation.current += 1;
      try {
        const next = await api<SessionView>(path, {
          method: "POST",
          body,
          signal: within(SWITCH_MS),
        });
        switching.current = false;
        if (keep) keepPlace(null);
        else forgetPlace();
        accept(next, false, page);
        router.replace(page);
      } catch (error) {
        switching.current = false;
        void synchronize(false, false);
        throw error;
      }
    },
    [accept, router, synchronize],
  );
  const toPicker = useCallback(
    () => change("/api/session/picker", "/profiles"),
    [change],
  );
  const toPin = useCallback(
    () => change("/api/session/picker", "/parent/unlock", undefined, true),
    [change],
  );
  const chooseKid = useCallback(
    (id: string) => change("/api/session/kid", "/kid", { profileId: id }),
    [change],
  );
  const logout = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST" });
    accept(null, true);
    router.replace("/login");
  }, [accept, router]);

  const activity = useCallback(() => {
    if (
      sessionRef.current?.mode !== "parent" ||
      Date.now() - lastInteraction.current < 30000
    )
      return;
    lastInteraction.current = Date.now();
    void api<SessionView>("/api/parent/activity", { method: "POST" })
      .then((next) => {
        if (fingerprint(next) === fingerprint(sessionRef.current)) {
          sessionRef.current = next;
          setSession(next);
        }
      })
      .catch((error) => {
        if (error instanceof APIError && [401, 403].includes(error.status))
          void synchronize(false);
      });
  }, [synchronize]);

  return (
    <SessionContext.Provider
      value={{
        session,
        checking,
        connectionError,
        reconnecting,
        elsewhere,
        notice,
        destination,
        accept,
        refresh: synchronize,
        toPicker,
        toPin,
        chooseKid,
        logout,
        activity,
      }}
    >
      {children}
      {reconnecting && (waiting || (session && !connectionError)) && (
        <p className="reconnecting" role="status">
          <span aria-hidden="true" />
          {waiting ? "Still reconnecting. Try that again in a moment." : "Reconnecting…"}
        </p>
      )}
    </SessionContext.Provider>
  );
}

export function useAccountSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("AccountSessionProvider is required");
  return context;
}

export function SessionLoading() {
  return (
    <div className="account-loading" role="status">
      A little moment…
    </div>
  );
}

/** One calm message in place of a page, in the same look as the rest. */
export function QuietPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="quiet-page">
      <img src="/sidekick-mascot.svg" width="150" height="108" alt="" />
      <h1>{title}</h1>
      {children}
    </main>
  );
}

/** What every other tab shows while a parent is in parent mode in one of them. */
function ParentElsewhere() {
  const { toPicker, toPin } = useAccountSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  function leave(where: () => Promise<void>) {
    setBusy(true);
    setError(null);
    void where()
      .catch((caught) => setError(errorMessage(caught)))
      .finally(() => setBusy(false));
  }
  return (
    <QuietPage title="Parent mode is open in another tab.">
      <p>A grown-up is using Sidekick there right now.</p>
      <button
        className="button primary"
        disabled={busy}
        onClick={() => leave(toPicker)}
      >
        Back to profiles
      </button>
      <button
        className="text-button"
        disabled={busy}
        onClick={() => leave(toPin)}
      >
        Parents: use this tab instead
      </button>
      <small>Either one closes parent mode in the other tab.</small>
      {error && (
        <p className="account-error" role="alert">
          {error}
        </p>
      )}
    </QuietPage>
  );
}

export function RequireMode({
  mode,
  children,
}: {
  mode?: SessionView["mode"];
  children: React.ReactNode;
}) {
  const {
    session,
    checking,
    connectionError,
    elsewhere,
    destination,
    refresh,
    activity,
  } = useAccountSession();
  const router = useRouter();
  const fits =
    !!session &&
    !session.verificationRequired &&
    (!mode || session.mode === mode);
  useEffect(() => {
    if (checking || connectionError || elsewhere) return;
    if (!session) router.replace("/login");
    else if (session.verificationRequired) router.replace("/verify-email");
    else if (mode && session.mode !== mode)
      router.replace(destination || sessionDestination(session));
  }, [checking, connectionError, elsewhere, session, mode, router, destination]);
  useEffect(() => {
    if (mode !== "parent" || !fits) return;
    // Reading counts as being here: scrolling with a wheel or a finger, not only taps, clicks and keys.
    const kinds = ["pointerdown", "keydown", "wheel", "touchmove"];
    const here = (event: Event) => {
      if (event.isTrusted) activity();
    };
    for (const kind of kinds)
      window.addEventListener(kind, here, { capture: true, passive: true });
    return () => {
      for (const kind of kinds)
        window.removeEventListener(kind, here, { capture: true });
    };
  }, [mode, fits, activity]);
  if (connectionError)
    return (
      <QuietPage title="Sidekick couldn’t connect.">
        <p>Check your internet. This page comes back by itself.</p>
        <button className="button primary" onClick={() => void refresh(false)}>
          Try again
        </button>
      </QuietPage>
    );
  if (elsewhere) return <ParentElsewhere />;
  // While a check runs, a page that still fits stays where it is, hidden, so nothing on it is lost.
  if (!fits) return <SessionLoading />;
  return <>{children}</>;
}
