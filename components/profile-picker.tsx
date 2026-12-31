"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Plus, ShieldCheck } from "lucide-react";
import { api, errorMessage } from "@/lib/account-api";
import type { PickerProfile } from "@/lib/account-types";
import { AccountShell, Avatar, FormError, FormSuccess, LogoutButton } from "./account-ui";
import { RequireMode, useAccountSession } from "./account-session";
import { PieceShape, useNarrow } from "./puzzle-piece";
import { startTour, useTourOn } from "./tour";

/** How many letters the longest word of a name has. A long one is set smaller, so it is never cut in two. */
const longestWord = (name: string) => Math.max(1, ...name.split(/[\s-]+/).map((word) => word.length));

function PickerContent() {
  const { session, chooseKid, notice, reconnecting } = useAccountSession();
  const touring = useTourOn();
  const [profiles, setProfiles] = useState<PickerProfile[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const narrow = useNarrow();
  useEffect(() => {
    if (session?.mode !== "picker") return;
    const controller = new AbortController();
    let active = true;
    api<{ profiles: PickerProfile[] }>("/api/profiles", {
      signal: controller.signal,
    })
      .then((data) => {
        if (active) {
          setProfiles(data.profiles);
          setLoaded(true);
          setError(null);
          // Only a new family (no child yet) gets the quick tour.
          if (!data.profiles.length) startTour();
        }
      })
      .catch((error) => {
        if (active) setError(errorMessage(error));
      });
    return () => {
      active = false;
      controller.abort();
    };
    // Without the profiles yet, look again once Sidekick is back.
  }, [session?.mode, session?.version, !loaded && reconnecting]);
  async function pick(id: string) {
    setBusy(true);
    setError(null);
    try {
      await chooseKid(id);
    } catch (caught) {
      setError(errorMessage(caught));
      setBusy(false);
    }
  }
  return (
    <AccountShell>
      <section className="picker-intro">
        <h1>Who’s learning today?</h1>
      </section>
      <FormSuccess message={notice?.page === "/profiles" ? notice.text : null} />
      <FormError message={error} />
      <div className="profile-grid">
        {profiles.map((profile, index) => (
          <button
            key={profile.id}
            className="profile-tile"
            data-tour={index === 0 ? "kid" : undefined}
            data-tour-name={profile.firstName}
            disabled={busy}
            onClick={() => void pick(profile.id)}
            style={{ zIndex: profiles.length - index }}
          >
            {/* Each child is a piece, and its tab goes into the next one. On a phone they stand two by two, apart. */}
            <PieceShape
              shade={index % 2 ? "lime" : "orange"}
              edges={narrow ? [index % 2 ? 0 : 1, 0, index % 2 ? 1 : 0, 0] : [index % 2 ? 0 : 1, 1, 0, index ? -1 : 0]}
              knob={narrow ? 38 : 56}
            />
            <Avatar avatar={profile.avatarKey} size="large" />
            <span className="profile-words">
              <span className="profile-name" style={{ "--longest": longestWord(profile.firstName) } as CSSProperties}>{profile.firstName}</span>
              <small>Let’s learn</small>
            </span>
          </button>
        ))}
        <button
          className="profile-tile parent-tile"
          data-tour={loaded && !profiles.length ? "parent" : undefined}
          disabled={busy}
          onClick={() => {
            // With no connection this would leave Sidekick for the browser's own error page.
            if (reconnecting || !navigator.onLine) setError(errorMessage(new TypeError("offline")));
            else router.push("/parent/unlock");
          }}
        >
          <PieceShape edges={narrow ? [0, 0, 1, 0] : [0, 0, 1, profiles.length ? -1 : 0]} knob={narrow ? 38 : 56} />
          <span className="parent-avatar">
            <ShieldCheck size={39} aria-hidden="true" />
          </span>
          <span className="profile-words">
            <span className="profile-name">Parent</span>
            <small>
              <LockKeyhole size={12} aria-hidden="true" />
              PIN protected
            </small>
          </span>
        </button>
      </div>
      {loaded && profiles.length === 0 && !touring && (
        <div className="empty-family">
          <Plus size={19} aria-hidden="true" />
          <p>
            Start in <strong>Parent</strong> to set your PIN and add your first
            child.
          </p>
        </div>
      )}
      <div className="picker-logout">
        <LogoutButton />
      </div>
    </AccountShell>
  );
}

export function ProfilePicker() {
  return (
    <RequireMode mode="picker">
      <PickerContent />
    </RequireMode>
  );
}
