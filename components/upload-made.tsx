"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/account-api";
import type { MadeFromUpload } from "@/lib/lesson-types";
import { parentLesson } from "@/lib/parent-links";

const LOOK_AGAIN_MS = 8000;

/** On the parent's Work page, under one upload: the lesson and the game that were made from it for the child.
    A page that got neither shows nothing here. */
export function UploadMade({ kidId, uploadId, read }: { kidId: string; uploadId: string; read: boolean }) {
  const [made, setMade] = useState<MadeFromUpload | null>(null);
  useEffect(() => {
    if (!read) return;
    const request = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function look() {
      try {
        const next = await api<MadeFromUpload>(
          `/api/lessons/parent/${encodeURIComponent(kidId)}/made/${encodeURIComponent(uploadId)}`,
          { signal: request.signal },
        );
        if (request.signal.aborted) return;
        setMade(next);
        if (next.lesson.state === "making" || next.game.state === "making")
          timer = setTimeout(() => void look(), LOOK_AGAIN_MS);
      } catch {
        // The list works without this line.
      }
    }
    void look();
    return () => {
      request.abort();
      clearTimeout(timer);
    };
  }, [kidId, uploadId, read]);
  if (!made) return null;
  const { name, lesson, game } = made;
  if (lesson.state === "none" && game.state === "none") return null;
  return (
    <ul className="upload-made" aria-label={`Made for ${name}`}>
      {lesson.state === "ready" && lesson.id ? (
        <li>
          <Link className="skill-test-link" href={parentLesson(kidId, lesson.id)} prefetch={false}>
            {lesson.watched ? `${name} watched the lesson` : `Lesson ready for ${name}`}
          </Link>
        </li>
      ) : lesson.state === "making" ? (
        <li>Making a lesson for {name}…</li>
      ) : lesson.state === "tomorrow" ? (
        <li>{name}’s lesson will be ready tomorrow</li>
      ) : null}
      {game.state === "ready" ? (
        <li>{game.played ? `${name} played ${game.title}` : `Game ready for ${name}: ${game.title}`}</li>
      ) : game.state === "making" ? (
        <li>Making a game for {name}…</li>
      ) : null}
    </ul>
  );
}
