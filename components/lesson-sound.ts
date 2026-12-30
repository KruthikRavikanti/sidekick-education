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
      const frame = document.querySelector<HTMLIFrameElement>("iframe.game-frame")?.contentWindow;
      // Only this page's own lesson frame, which has an opaque origin the browser reports as "null".
      if (!frame || event.source !== frame || event.origin !== "null") return;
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
