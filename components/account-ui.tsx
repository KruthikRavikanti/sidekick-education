"use client";

import Link from "next/link";
import { ChevronLeft, LogOut, ShieldCheck, Users } from "lucide-react";
import type { AvatarKey } from "@/lib/account-types";
import { useAccountSession } from "./account-session";
import { useState } from "react";
import { errorMessage } from "@/lib/account-api";

export const AVATARS: {
  key: AvatarKey;
  emoji: string;
  label: string;
  color: string;
}[] = [
  { key: "fox", emoji: "🦊", label: "Fox", color: "orange" },
  { key: "owl", emoji: "🦉", label: "Owl", color: "lime" },
  { key: "bear", emoji: "🐻", label: "Bear", color: "berry" },
  { key: "bunny", emoji: "🐰", label: "Bunny", color: "lime" },
  { key: "cat", emoji: "🐱", label: "Cat", color: "orange" },
  { key: "panda", emoji: "🐼", label: "Panda", color: "berry" },
];
export function Avatar({
  avatar,
  size = "normal",
}: {
  avatar: AvatarKey;
  size?: "small" | "normal" | "large";
}) {
  const preset = AVATARS.find((a) => a.key === avatar) || AVATARS[0];
  return (
    <span
      className={`kid-avatar avatar-${preset.color} avatar-${size}`}
      role="img"
      aria-label={preset.label}
    >
      {preset.emoji}
    </span>
  );
}

/** Switch profile, wherever it is on the page: it waits, and it says so when it could not be done. */
export function useSwitchProfile() {
  const { toPicker } = useAccountSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go() {
    setBusy(true);
    setError(null);
    try {
      await toPicker();
    } catch (caught) {
      setError(errorMessage(caught));
    }
    setBusy(false);
  }
  return { go, busy, error };
}

/** The bar on top of every page: the logo, whose page this is, and Switch profile, always in the same places.
    Before anyone is picked (kind "account") it is only the logo, on the dark wall. */
export function TopBar({
  kind,
  home = "/profiles",
  nav,
  tourSwitch,
  switcher,
}: {
  kind: "account" | "kid" | "parent";
  home?: string;
  nav?: React.ReactNode; // the parent's children and pages
  tourSwitch?: boolean;
  switcher: { go: () => Promise<void>; busy: boolean };
}) {
  const { session } = useAccountSession();
  const kid = kind === "kid" ? session?.activeKid : null;
  return (
    <header className="account-header">
      <Link href={home} prefetch={false} aria-label="Sidekick home">
        <img src={kind === "account" ? "/look/logo-light.svg" : "/sidekick-logo.svg"} width="164" height="42" alt="Sidekick" />
      </Link>
      {nav}
      {kind !== "account" && (
        <div className="account-header-actions">
          {kind === "parent" && (
            <span className="parent-mode-label">
              <ShieldCheck size={16} aria-hidden="true" />
              Parent mode
            </span>
          )}
          {kid && (
            <span className="header-kid" aria-hidden="true">
              <span>{kid.firstName}</span>
              <Avatar avatar={kid.avatarKey} size="small" />
            </span>
          )}
          <button
            className="text-button"
            data-tour={tourSwitch ? "switch" : undefined}
            disabled={switcher.busy}
            onClick={() => void switcher.go()}
          >
            <Users size={16} aria-hidden="true" />
            Switch profile
          </button>
        </div>
      )}
    </header>
  );
}

export function AccountShell({
  children,
  kind = "account",
  backHref,
  tourSwitch,
  nav,
  bar,
}: {
  children: React.ReactNode;
  kind?: "account" | "kid" | "parent";
  backHref?: string;
  tourSwitch?: boolean; // the quick tour stops at Switch profile here
  nav?: React.ReactNode;
  bar?: React.ReactNode; // takes the place of everything in the top bar, while a child does a puzzle
}) {
  const { go, busy, error } = useSwitchProfile();
  return (
    <div className={`account-shell shell-${kind}`}>
      {bar ? <header className="account-header">{bar}</header> : <TopBar kind={kind} nav={nav} tourSwitch={tourSwitch} switcher={{ go, busy }} />}
      <main className="account-main">
        {backHref && (
          <Link className="account-back" href={backHref} prefetch={false}>
            <ChevronLeft size={15} aria-hidden="true" />
            Back
          </Link>
        )}
        <FormError message={error} />
        {children}
      </main>
    </div>
  );
}

/** What a tap just opened, a question or a form, comes onto the screen by itself: `ref={intoView}`. */
export function intoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "nearest" });
}

export function FormError({ message }: { message: string | null }) {
  // Only a sentence is ever shown, whatever a caller hands over.
  return message && typeof message === "string" ? (
    <p className="account-error" role="alert">
      {message}
    </p>
  ) : null;
}
export function FormSuccess({ message }: { message: string | null }) {
  return message ? (
    <p className="account-success" role="status">
      {message}
    </p>
  ) : null;
}
export function LogoutButton() {
  const { logout } = useAccountSession();
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <button
        className="text-button"
        onClick={() =>
          void logout().catch((caught) => setError(errorMessage(caught)))
        }
      >
        <LogOut size={16} aria-hidden="true" />
        Log out
      </button>
      <FormError message={error} />
    </div>
  );
}
