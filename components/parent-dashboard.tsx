"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  KeyRound,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { api, APIError, errorMessage } from "@/lib/account-api";
import { GRADES } from "@/lib/account-types";
import type {
  AvatarKey,
  DashboardData,
  Grade,
  KidProfile,
  ParentSettingsView,
  SessionView,
} from "@/lib/account-types";
import type { GameHistoryItem } from "@/lib/game-types";
import { keepPlace } from "@/lib/parent-place";
import { RequireMode, useAccountSession } from "./account-session";
import { HomeworkUploads } from "./homework-uploads";
import { ParentGameHistory } from "./game-history";
import { ParentLessonHistory } from "./lesson-history";
import { ParentPracticeTests } from "./practice/parent-tests";
import { PUZZLE_GRADES } from "@/lib/practice-types";
import { SkillMap } from "./skill-map";
import { GoogleAuthButton } from "./google-auth";
import {
  AccountShell,
  AVATARS,
  Avatar,
  FormError,
  intoView,
  LogoutButton,
} from "./account-ui";

/** What a tap just opened is always on the screen, also on a phone where it is longer than what was there. */
function useBroughtIntoView<T extends HTMLElement>() {
  const box = useRef<T>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return box;
}

function DeleteChild({
  profile,
  onDeleted,
  onCancel,
}: {
  profile: KidProfile;
  onDeleted: () => Promise<void>;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const box = useBroughtIntoView<HTMLDivElement>();
  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/parent/profiles/${profile.id}`, { method: "DELETE" });
      await onDeleted();
      onCancel();
    } catch (caught) {
      setError(errorMessage(caught));
      setBusy(false);
    }
  }
  return (
    <div
      ref={box}
      className="delete-confirmation"
      role="alertdialog"
      aria-labelledby="delete-child-title"
    >
      <h3 id="delete-child-title">Delete {profile.firstName}’s profile?</h3>
      <p>
        This deletes everything Sidekick has for {profile.firstName}: homework,
        lessons, games, practice tests and the skill map. You can’t undo this.
      </p>
      <FormError message={error} />
      <div className="form-actions">
        <button
          className="button danger"
          onClick={() => void remove()}
          disabled={busy}
        >
          {busy ? "Deleting…" : "Yes, delete it all"}
        </button>
        <button className="text-button" onClick={onCancel} disabled={busy}>
          Keep {profile.firstName}
        </button>
      </div>
    </div>
  );
}

function ChildEditor({
  profile,
  first,
  onSaved,
  onCancel,
}: {
  profile: KidProfile | null;
  first: boolean;
  onSaved: (id?: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [firstName, setFirstName] = useState(profile?.firstName || "");
  const [grade, setGrade] = useState<Grade>(profile?.grade || "K");
  const [avatarKey, setAvatarKey] = useState<AvatarKey>(
    profile?.avatarKey || "fox",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // One key for this form. If the reply to Add child gets lost and it is tapped again, it is still the same child.
  const [requestKey] = useState(() => crypto.randomUUID());
  const [unsure, setUnsure] = useState(false);
  const form = useBroughtIntoView<HTMLFormElement>();
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const child = await api<KidProfile>(
        `/api/parent/profiles${profile ? `/${profile.id}` : ""}`,
        {
          method: profile ? "PATCH" : "POST",
          body: {
            firstName: firstName.trim(),
            grade,
            avatarKey,
            ...(profile ? {} : { requestKey }),
          },
        },
      );
      await onSaved(child.id);
      onCancel();
    } catch (caught) {
      setError(errorMessage(caught));
      // Sidekick may have saved it and only the answer got lost. Then the list has to be read again, also after Cancel.
      setUnsure(!(caught instanceof APIError));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form ref={form} className="child-editor" data-tour={first ? "child-form" : undefined} onSubmit={submit}>
      <h3>
        {profile
          ? `Edit ${profile.firstName}’s profile`
          : "Add a little learner"}
      </h3>
      <label htmlFor="child-first-name">First name or nickname</label>
      <input
        id="child-first-name"
        required
        maxLength={40}
        value={firstName}
        autoComplete="off"
        onChange={(e) => setFirstName(e.target.value)}
      />
      <label htmlFor="child-grade">Grade</label>
      <select
        id="child-grade"
        value={grade}
        onChange={(e) => setGrade(e.target.value as Grade)}
      >
        {GRADES.map((value) => (
          <option key={value} value={value}>
            {value === "K" ? "Kindergarten" : `Grade ${value}`}
          </option>
        ))}
      </select>
      <fieldset className="avatar-fieldset">
        <legend>Choose an avatar</legend>
        <div
          className="avatar-options"
          role="radiogroup"
          aria-label="Choose an avatar"
        >
          {AVATARS.map((avatar) => (
            <button
              key={avatar.key}
              type="button"
              role="radio"
              aria-checked={avatarKey === avatar.key}
              aria-label={avatar.label}
              onClick={() => setAvatarKey(avatar.key)}
            >
              <Avatar avatar={avatar.key} size="small" />
              {avatarKey === avatar.key && (
                <Check size={13} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </fieldset>
      <FormError message={error} />
      <div className="form-actions">
        <button className="button primary" disabled={busy}>
          {busy ? "Saving…" : profile ? "Save changes" : "Add child"}
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            onCancel();
            if (unsure) void onSaved().catch(() => undefined);
          }}
          disabled={busy}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function ProfileManagement({
  profiles,
  reload,
}: {
  profiles: KidProfile[];
  reload: (id?: string) => Promise<void>;
}) {
  // One thing is open at a time: a new child, or the form or the delete question inside one child's own row.
  const [open, setOpen] = useState<{ kind: "new" | "edit" | "delete"; id?: string } | null>(null);
  // The child whose changes were just saved. The form closes, so the row says so and stays on the screen.
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => {
    if (!saved || open) return;
    const timer = setTimeout(() => setSaved(null), 5000);
    return () => clearTimeout(timer);
  }, [saved, open]);
  const toggle = (kind: "edit" | "delete", id: string) =>
    setOpen(open?.kind === kind && open.id === id ? null : { kind, id });
  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <h2>Your little learners</h2>
          <p>
            {profiles.length} of 6 profiles. First names or nicknames only.
          </p>
        </div>
        {open?.kind !== "new" && (
          <button
            className="button secondary"
            data-tour={profiles.length ? undefined : "add-child"}
            disabled={profiles.length >= 6}
            onClick={() => setOpen({ kind: "new" })}
          >
            <Plus size={16} aria-hidden="true" />
            Add child
          </button>
        )}
      </div>
      {open?.kind === "new" && (
        <ChildEditor
          profile={null}
          first={profiles.length === 0}
          onSaved={reload}
          onCancel={() => setOpen(null)}
        />
      )}
      {profiles.length === 0 && !open && (
        <div className="dashboard-empty">
          <Users size={30} aria-hidden="true" />
          <h3>Room for your first learner.</h3>
          <p>Add a child to give them a home of their own.</p>
        </div>
      )}
      <div className="managed-profiles">
        {profiles.map((profile) => (
          <article key={profile.id} className="managed-profile">
            <Avatar avatar={profile.avatarKey} size="small" />
            <div>
              <h3>{profile.firstName}</h3>
              <p>
                {profile.grade === "K"
                  ? "Kindergarten"
                  : `Grade ${profile.grade}`}
              </p>
              {saved === profile.id && !open && <p ref={intoView} className="managed-saved" role="status">Saved.</p>}
            </div>
            <button
              className="icon-button"
              aria-label={`Edit ${profile.firstName}`}
              aria-expanded={open?.kind === "edit" && open.id === profile.id}
              onClick={() => toggle("edit", profile.id)}
            >
              <Pencil size={15} />
            </button>
            <button
              className="icon-button"
              aria-label={`Delete ${profile.firstName}`}
              aria-expanded={open?.kind === "delete" && open.id === profile.id}
              onClick={() => toggle("delete", profile.id)}
            >
              <Trash2 size={15} />
            </button>
            {open?.id === profile.id && open.kind === "edit" && (
              <ChildEditor
                profile={profile}
                first={false}
                onSaved={async (id) => {
                  await reload(id);
                  if (id) setSaved(id);
                }}
                onCancel={() => setOpen(null)}
              />
            )}
            {open?.id === profile.id && open.kind === "delete" && (
              <DeleteChild
                profile={profile}
                onDeleted={reload}
                onCancel={() => setOpen(null)}
              />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function ParentSettings() {
  const { accept, reconnecting } = useAccountSession();
  const [settings, setSettings] = useState<ParentSettingsView | null>(null);
  const [currentPin, setCurrentPin] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Each form says what went wrong right above its own button.
  const [pinError, setPinError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    api<ParentSettingsView>("/api/parent/settings", {
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;
        setSettings(data);
        setError(null);
      })
      .catch((caught) => {
        if (!controller.signal.aborted) setError(errorMessage(caught));
      });
    return () => controller.abort();
    // Without the settings yet, look again once Sidekick is back.
  }, [!settings && reconnecting]);
  async function changePin(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setPinError(null);
    if (pin !== confirmPin) {
      setPinError("The new PINs don’t match.");
      setBusy(false);
      return;
    }
    try {
      const next = await api<SessionView>("/api/parent/pin/change", {
        method: "POST",
        body: { currentPin, pin, confirmPin },
      });
      keepPlace(null);
      accept(
        next,
        false,
        "/parent/unlock",
        "Your new PIN is saved. Enter it to open parent mode.",
      );
    } catch (caught) {
      setPinError(errorMessage(caught));
      setBusy(false);
    }
  }
  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setPasswordError(null);
    try {
      accept(
        await api<SessionView>("/api/auth/password", {
          method: "POST",
          body: { currentPassword, newPassword },
        }),
        true,
        "/profiles",
        "Your new password is saved.",
      );
    } catch (caught) {
      setPasswordError(errorMessage(caught));
      setBusy(false);
    }
  }
  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <h2>Parent settings</h2>
          <p>{settings?.email}</p>
        </div>
        <LogoutButton />
      </div>
      <FormError message={error} />
      {settings && (settings.googleConnected || settings.googleAvailable) && (
        <div className="settings-form google-account-settings">
          <h3>Google sign-in</h3>
          {settings.googleConnected ? (
            <p>
              Google is connected. You can use it to sign in to this family’s
              account.
              {!settings.hasPassword &&
                " Your parent PIN still protects parent mode."}
            </p>
          ) : (
            <>
              <p>Connect Google to sign in to this same account next time.</p>
              <GoogleAuthButton
                intent="link"
                disabled={busy}
                onError={setError}
                onBusyChange={setBusy}
              >
                Connect Google
              </GoogleAuthButton>
            </>
          )}
        </div>
      )}
      <div className="settings-grid">
        <form className="settings-form" onSubmit={changePin}>
          <h3>
            <KeyRound size={19} aria-hidden="true" />
            Change your PIN
          </h3>
          <p>You’ll enter the new PIN next, on every device.</p>
          <label htmlFor="current-pin">Current PIN</label>
          <input
            id="current-pin"
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4,6}"
            minLength={4}
            maxLength={6}
            autoComplete="off"
            required
            value={currentPin}
            onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))}
          />
          <label htmlFor="settings-new-pin">New PIN</label>
          <input
            id="settings-new-pin"
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4,6}"
            minLength={4}
            maxLength={6}
            autoComplete="off"
            required
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          />
          <label htmlFor="settings-confirm-pin">Confirm new PIN</label>
          <input
            id="settings-confirm-pin"
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4,6}"
            minLength={4}
            maxLength={6}
            autoComplete="off"
            required
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
          />
          <FormError message={pinError} />
          <button className="button primary" disabled={busy}>
            Change PIN
          </button>
        </form>
        {settings?.hasPassword && (
          <form className="settings-form" onSubmit={changePassword}>
            <h3>
              <ShieldCheck size={19} aria-hidden="true" />
              Change your password
            </h3>
            <p>This signs you out on your other devices.</p>
            <label htmlFor="current-password">Current password</label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              maxLength={128}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <FormError message={passwordError} />
            <button className="button primary" disabled={busy}>
              Change password
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export type View = "map" | "work" | "games" | "lessons" | "tests" | "family";
const views: { key: View; label: string }[] = [
  { key: "map", label: "Skill map" },
  { key: "work", label: "Work" },
  { key: "games", label: "Games" },
  { key: "lessons", label: "Lessons" },
  { key: "tests", label: "Tests" },
  { key: "family", label: "Family and settings" },
];

function gradeLabel(grade: Grade) {
  return grade === "K" ? "Kindergarten" : `Grade ${grade}`;
}

function WorkSummary({ data }: { data: DashboardData }) {
  const name = data.profile.firstName;
  const stats = [
    { label: "Questions read", value: data.analytics.problemsAttempted },
    { label: "Correct answers", value: data.analytics.problemsCorrect },
    { label: "Not graded yet", value: data.analytics.problemsUngraded ?? 0 },
  ];
  return (
    <section className="portal-hero portal-hero-lime">
      <div>
        <p className="portal-eyebrow">
          {name} · {gradeLabel(data.profile.grade)}
        </p>
        <h1>{name}’s work.</h1>
        <p>
          Each question counts once. Blank or hard to read answers never count
          for or against a skill.
        </p>
      </div>
      <dl className="portal-stats" aria-label="Uploaded work so far">
        {stats.map((stat) => (
          <div className="portal-stat" key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const LOOK_AGAIN_MS = 4000;

function ParentContent() {
  const { session, accept, reconnecting } = useAccountSession();
  const [profiles, setProfiles] = useState<KidProfile[]>([]);
  // Where the parent is lives in the address (ids only, never a name): the page, the child, an open practice test, and
  // the skill the map opens on. So Back goes to where they just were, and the PIN page can bring them back after a lock.
  const address = useSearchParams();
  const view = views.find((item) => item.key === address.get("view"))?.key ?? "map";
  const child = address.get("child");
  const selected = (profiles.find((p) => p.id === child) ?? profiles[0])?.id ?? "";
  const test = view === "tests" ? address.get("test") : null;
  const focus = view === "map" ? address.get("skill") : null;
  const here = useRef({ view, child: selected, test, focus });
  useEffect(() => {
    here.current = { view, child: selected, test, focus };
  });
  const go = useCallback(
    (to: { view: View; child?: string; test?: string | null; skill?: string }, replace = false) => {
      const query = new URLSearchParams({ view: to.view });
      if (to.child) query.set("child", to.child);
      if (to.test) query.set("test", to.test);
      if (to.skill) query.set("skill", to.skill);
      const next = `/parent/dashboard?${query}`;
      const now = here.current;
      // Already here: no second entry for Back to stop at.
      if (now.view === to.view && now.child === to.child && now.test === (to.test ?? null) && now.focus === (to.skill ?? null)) return;
      window.history[replace ? "replaceState" : "pushState"](null, "", next);
      if (!replace) window.scrollTo({ top: 0, behavior: "instant" });
    },
    [],
  );
  const [data, setData] = useState<DashboardData | null>(null);
  const [games, setGames] = useState<GameHistoryItem[]>([]);
  const [review, setReview] = useState<{
    reviewer: boolean;
    waiting?: number;
  } | null>(null);
  const [stamp, setStamp] = useState(0);
  const [tries, setTries] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(
    async (id?: string) => {
      const next = await api<{ profiles: KidProfile[] }>("/api/parent/profiles");
      setProfiles(next.profiles);
      if (id) go({ view: "family", child: id }, true);
      setLoaded(true);
    },
    [go],
  );
  const refresh = useCallback(() => setStamp((value) => value + 1), []);
  useEffect(() => {
    let active = true;
    let again: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    api<{ profiles: KidProfile[] }>("/api/parent/profiles", {
      signal: controller.signal,
    })
      .then((next) => {
        if (active) {
          setProfiles(next.profiles);
          setLoaded(true);
          setError(null);
        }
      })
      .catch((caught) => {
        if (!active) return;
        setError(errorMessage(caught));
        if (!(caught instanceof APIError)) again = setTimeout(() => setTries((value) => value + 1), LOOK_AGAIN_MS);
      });
    // Reviewers get a way into the review page from every screen of the portal.
    api<{ reviewer: boolean; waiting?: number }>("/api/games/review/me", {
      signal: controller.signal,
    })
      .then((next) => {
        if (active) setReview(next);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      clearTimeout(again);
      controller.abort();
    };
    // Read when the portal opens, and again once Sidekick is back if that did not work.
  }, [session?.version, !loaded && reconnecting, tries]);
  // Read the child's picture again whenever the child or the page changes, and after an upload changes.
  useEffect(() => {
    setData(null);
    setError(null);
  }, [selected, view]);
  useEffect(() => {
    if (!selected || (view !== "map" && view !== "work")) return;
    let active = true;
    let again: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    api<DashboardData>(`/api/parent/dashboard/${selected}`, {
      signal: controller.signal,
    })
      .then((next) => {
        if (!active) return;
        setData(next);
        setError(null);
      })
      .catch((caught) => {
        if (!active) return;
        setError(errorMessage(caught));
        // A line that dropped for a moment: look again by itself, so the message does not stay when the line is back.
        if (!(caught instanceof APIError)) again = setTimeout(refresh, LOOK_AGAIN_MS);
      });
    return () => {
      active = false;
      clearTimeout(again);
      controller.abort();
    };
  }, [selected, view, stamp, refresh, session?.version, !data && reconnecting]);
  useEffect(() => {
    setGames([]);
    if (!selected || view !== "map") return;
    const controller = new AbortController();
    // The map shows which game was played for a skill. Without it the map still works.
    api<{ runs: GameHistoryItem[] }>(
      `/api/games/parent/${encodeURIComponent(selected)}/history`,
      { signal: controller.signal },
    )
      .then((next) => {
        if (!controller.signal.aborted) setGames(next.runs);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [selected, view, session?.version]);
  const shown: View = loaded && profiles.length === 0 ? "family" : view;
  const openTest = useCallback(
    (id: string | null) => go({ view: "tests", child: selected, test: id }),
    [go, selected],
  );
  const loading = !error && (
    <p className="dashboard-loading" role="status">
      Gathering the little details…
    </p>
  );
  return (
    // The top bar is the one every child screen has, so the logo and Switch profile never move. The children and the
    // parent's pages are its second row.
    <AccountShell
      kind="parent"
      tourSwitch={profiles.length > 0}
      nav={
        <div className={`portal-side${loaded ? "" : " is-loading"}`}>
          {profiles.length > 0 && (
            <div className="portal-children" role="group" aria-label="Children">
              <p className="portal-label" aria-hidden="true">Children</p>
              {profiles.map((profile) => (
                <button
                  type="button"
                  key={profile.id}
                  className="portal-child"
                  aria-pressed={profile.id === selected}
                  onClick={() => go({ view: shown, child: profile.id })}
                >
                  <span aria-hidden="true">
                    <Avatar avatar={profile.avatarKey} size="small" />
                  </span>
                  <span>
                    {profile.firstName}
                    <small>{gradeLabel(profile.grade)}</small>
                  </span>
                </button>
              ))}
            </div>
          )}
          {/* Before the first child there is only one page, so there is nothing to choose from. */}
          {(!loaded || profiles.length > 0) && <nav className="portal-nav" aria-label="Parent portal">
            {views.map((item) => (
              <button
                type="button"
                key={item.key}
                className={`portal-nav-${item.key}${shown === item.key ? " selected" : ""}`}
                aria-current={shown === item.key ? "page" : undefined}
                onClick={() => go({ view: item.key, child: selected })}
              >
                {item.key === "family" && <Settings size={22} aria-hidden="true" />}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>}
          {review?.reviewer && (
            <Link
              className="portal-review"
              href="/parent/games"
              prefetch={false}
            >
              Review games
              <small>
                {review.waiting
                  ? `${review.waiting} waiting for you`
                  : "Nothing waiting right now"}
              </small>
            </Link>
          )}
        </div>
      }
    >
      <div className="portal">
        <div className="portal-main">
          <FormError message={error} />
          {shown === "family" ? (
            <>
              <ProfileManagement
                profiles={profiles}
                reload={async (id) => {
                  if (session) accept(session);
                  await reload(id);
                }}
              />
              <ParentSettings />
            </>
          ) : shown === "games" ? (
            selected ? (
              <ParentGameHistory
                key={`games:${selected}`}
                kidId={selected}
                profile={profiles.find((profile) => profile.id === selected)}
              />
            ) : null
          ) : shown === "lessons" ? (
            selected ? (
              <ParentLessonHistory
                key={`lessons:${selected}`}
                kidId={selected}
                profile={profiles.find((profile) => profile.id === selected)}
                onTest={openTest}
              />
            ) : null
          ) : shown === "tests" ? (
            selected ? (
              <ParentPracticeTests
                key={`tests:${selected}`}
                kidId={selected}
                test={test}
                onTest={openTest}
                onSkill={(id) => go({ view: "map", child: selected, skill: id })}
                onGames={() => go({ view: "games", child: selected })}
              />
            ) : null
          ) : shown === "work" ? (
            selected ? (
              <>
                {data ? <WorkSummary data={data} /> : loading}
                <HomeworkUploads
                  key={selected}
                  kidId={selected}
                  onChange={refresh}
                />
              </>
            ) : null
          ) : data ? (
            <SkillMap
              key={`${selected}:${focus ?? ""}`}
              kidId={selected}
              focus={focus}
              onTest={openTest}
              profile={data.profile}
              skills={data.skills}
              games={games}
              onUpload={() => go({ view: "work", child: selected })}
              onCheckUp={PUZZLE_GRADES.includes(data.profile.grade) ? () => go({ view: "tests", child: selected }) : undefined}
            />
          ) : (
            loading
          )}
        </div>
      </div>
    </AccountShell>
  );
}

export function ParentDashboard() {
  return (
    <RequireMode mode="parent">
      <ParentContent />
    </RequireMode>
  );
}
