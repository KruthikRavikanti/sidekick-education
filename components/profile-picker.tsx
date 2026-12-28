"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Plus, ShieldCheck } from "lucide-react";
import { api, errorMessage } from "@/lib/account-api";
import type { PickerProfile } from "@/lib/account-types";
import { AccountShell, Avatar, FormError, LogoutButton } from "./account-ui";
import { RequireMode, useAccountSession } from "./account-session";
import { TourReplay, TourSpot, TourWelcome, advanceTour, readTour, setTour } from "./tour";

function PickerContent() {
  const { session, chooseKid } = useAccountSession();
  const [profiles, setProfiles] = useState<PickerProfile[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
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
          // A family with no child yet gets the quick tour once.
          if (!data.profiles.length && !readTour()) setTour("welcome");
        }
      })
      .catch((error) => {
        if (active) setError(errorMessage(error));
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [session?.mode, session?.version]);
  async function pick(id: string) {
    setBusy(true);
    setError(null);
    try {
      advanceTour("pick-child", "upload");
      await chooseKid(id);
    } catch (caught) {
      setError(errorMessage(caught));
      setBusy(false);
    }
  }
  return (
    <AccountShell>
      <section className="picker-intro">
        <p className="account-eyebrow">ONE FAMILY. EVERY LITTLE LEARNER.</p>
        <h1>Who’s learning today?</h1>
        <p>Pick a profile and take the next little step.</p>
      </section>
      <FormError message={error} />
      <TourWelcome />
      <div className="profile-grid">
        {profiles.map((profile, index) => (
          <button
            key={profile.id}
            className="profile-tile"
            data-tour={index === 0 ? "kid-tile" : undefined}
            disabled={busy}
            onClick={() => void pick(profile.id)}
          >
            <Avatar avatar={profile.avatarKey} size="large" />
            <span>{profile.firstName}</span>
            <small>Let’s learn</small>
          </button>
        ))}
        <button
          className="profile-tile parent-tile"
          data-tour="parent"
          disabled={busy}
          onClick={() => {
            advanceTour("parent", "add-child");
            router.push("/parent/unlock");
          }}
        >
          <span className="parent-avatar">
            <ShieldCheck size={39} aria-hidden="true" />
          </span>
          <span>Parent</span>
          <small>
            <LockKeyhole size={12} aria-hidden="true" />
            PIN protected
          </small>
        </button>
      </div>
      {loaded && profiles.length === 0 && (
        <div className="empty-family">
          <Plus size={19} aria-hidden="true" />
          <p>
            Start in <strong>Parent</strong> to set your PIN and add your first
            child.
          </p>
        </div>
      )}
      <TourSpot
        step="parent"
        at={2}
        target='[data-tour="parent"]'
        title="Start in Parent"
        next={profiles.length ? { label: "Next", to: "pick-child" } : undefined}
      >
        Tap Parent to add your child. The first time, you’ll make a 4-digit PIN so this area stays just for grown-ups.
      </TourSpot>
      <TourSpot step="pick-child" at={4} target='[data-tour="kid-tile"]' title="Open their space">
        Tap your child’s picture. This is the screen they’ll use to upload work, play games and watch lessons.
      </TourSpot>
      <div className="picker-logout">
        <TourReplay />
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
