"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/account-api";
import { lessonPage, pageSeen, uploadPage } from "@/lib/kid-links";
import type { AddedPage } from "@/lib/lesson-types";

const LOOK_AGAIN_MS = 8000;

/** On the child's home: a page a grown-up sent in, while there is something in it to do or on its way. */
export function PageAdded() {
  const [added, setAdded] = useState<AddedPage | null>(null);
  useEffect(() => {
    const request = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function look() {
      try {
        const { page } = await api<{ page: AddedPage | null }>("/api/lessons/kid/added", { signal: request.signal });
        if (request.signal.aborted) return;
        setAdded(page);
        if (page?.state === "making") timer = setTimeout(() => void look(), LOOK_AGAIN_MS);
      } catch {
        // The home works without this card.
      }
    }
    void look();
    return () => {
      request.abort();
      clearTimeout(timer);
    };
  }, []);
  if (!added) return null;
  const heading = (
    <h2>
      Your <span className="page-added-whole">grown-up</span> added a page
    </h2>
  );
  if (added.state === "making")
    return (
      <div className="kid-action-card px-sent-card page-added-soon" role="status">
        {heading}
        <p>We’re looking at it now.</p>
      </div>
    );
  return (
    <Link
      className="kid-action-card px-sent-card"
      href={added.lesson ? lessonPage(added.lesson.id, "home") : uploadPage(added.uploadId)!}
      prefetch={false}
    >
      {heading}
      <p>
        {added.lesson
          ? `Here’s a lesson from it: ${added.lesson.title}`
          : added.state === "game"
            ? "There’s a game to go with it."
            : "Its lesson will be ready tomorrow."}
      </p>
      <span className="kid-action-arrow" aria-hidden="true">
        <ArrowRight size={22} />
      </span>
    </Link>
  );
}

/** On the child's home: the page they just sent in themselves, while it is read and once it is ready. Leaving the reading screen loses nothing. */
export function OwnPage() {
  const [page, setPage] = useState<{ uploadId: string; state: "reading" | "ready" } | null>(null);
  useEffect(() => {
    const request = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function look() {
      try {
        const found = await api<{ page: typeof page }>("/api/lessons/kid/own-page", { signal: request.signal });
        if (request.signal.aborted) return;
        setPage(found.page && found.page.uploadId !== pageSeen() ? found.page : null);
        if (found.page?.state === "reading") timer = setTimeout(() => void look(), LOOK_AGAIN_MS);
      } catch {
        // The home works without this card.
      }
    }
    void look();
    return () => {
      request.abort();
      clearTimeout(timer);
    };
  }, []);
  if (!page) return null;
  if (page.state === "reading")
    return (
      <div className="kid-action-card px-sent-card page-added-soon" role="status">
        <h2>Still reading your page</h2>
        <p>It will be right here when it’s ready.</p>
      </div>
    );
  return (
    <Link className="kid-action-card px-sent-card" href={uploadPage(page.uploadId)!} prefetch={false}>
      <h2>Your page is ready</h2>
      <p>See how it went.</p>
      <span className="kid-action-arrow" aria-hidden="true">
        <ArrowRight size={22} />
      </span>
    </Link>
  );
}
