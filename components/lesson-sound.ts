"use client";

import { useEffect } from "react";
import { setSoundOn, soundOn } from "./practice/sound";

/**
 * One sound setting for lessons and practice puzzles, kept on this device.
 *
 * A lesson plays in a locked frame with no storage, so it cannot keep the
 * setting itself. When its page is ready it is told whether sound is on, and
 * when the child presses Sound in the lesson bar, the choice is kept here.
 */
export function useLessonSound(kit: string | undefined, token?: string) {
  useEffect(() => {
    if (!kit) return;
    function receive(event: MessageEvent) {
      // Only this page's own lesson frames (the lesson, and one step of it shown another way), which have an opaque
      // origin the browser reports as "null".
      const frame = [...document.querySelectorAll<HTMLIFrameElement>("iframe.game-frame")]
        .map((item) => item.contentWindow)
        .find((item) => item !== null && item === event.source);
      if (!frame || event.origin !== "null") return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== "object" || data.sidekick !== kit) return;
      if (token && data.token !== token) return;
      if (data.type === "ready")
        frame.postMessage({ sidekick: kit, type: "sound", on: soundOn() }, "*");
      else if (data.type === "sound" && typeof data.on === "boolean") setSoundOn(data.on);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [kit, token]);
}
