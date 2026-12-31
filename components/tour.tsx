"use client";

/* The quick tour for a new family: one small pop-up that goes with the parent from button to button,
   until their child's first upload. Every word it says is in STOPS.
   It shows the first stop whose button is on the page (data-tour="..."), so it moves on by itself as
   the parent does each thing. It never blocks the page: clicks go through everywhere but its buttons.
   Only a family with no child yet starts it. Whether it is on lives in this browser (localStorage) and
   is cleared on the log in and sign up screens, so every new family that signs in here gets it. */

import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Tour = "on" | "done" | null;
type Stop = {
  target: string;
  at: number;
  title: string | ((element: HTMLElement) => string);
  text?: string;
  beside?: boolean; // a form: keep off its fields when there is room at its side
  last?: boolean;
};

const STOPS: Stop[] = [
  { target: "parent", at: 1, title: "Welcome!", text: "Tap Parent to add your child." },
  { target: "pin-new", at: 2, title: "Make a PIN", text: "It’s just for grown-ups.", beside: true },
  { target: "pin", at: 2, title: "Enter your PIN", beside: true },
  { target: "add-child", at: 3, title: "Tap Add child" },
  { target: "child-form", at: 3, title: "Name, grade, picture", text: "Then tap Add child.", beside: true },
  { target: "switch", at: 4, title: "All set!", text: "Tap Switch profile." },
  { target: "kid", at: 4, title: (element) => `Tap ${element.dataset.tourName}` },
  { target: "upload", at: 5, title: "Upload their homework", text: "Get a game and a lesson back.", last: true },
];
const TOTAL = 5;

const KEY = "sidekick.tour";
const EVENT = "sidekick-tour";

function readTour(): Tour {
  try {
    const value = localStorage.getItem(KEY);
    return value === "on" || value === "done" ? value : null;
  } catch {
    return null;
  }
}

function setTour(value: Tour) {
  try {
    if (value) localStorage.setItem(KEY, value);
    else localStorage.removeItem(KEY);
  } catch {
    // Without storage the tour still works on this page.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
}

/** A family with no child yet gets the tour, unless they skipped it. */
export function startTour() {
  if (readTour() !== "done") setTour("on");
}

export function finishTour() {
  if (readTour() === "on") setTour("done");
}

export function clearTour() {
  setTour(null);
}

export function useTourOn() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = (event?: Event) =>
      setOn((event instanceof CustomEvent ? event.detail : readTour()) === "on");
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync); // another tab finished it
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return on;
}

// Places are measured from the top of the page, not the screen, so the pop-up scrolls with its button.
type Box = { top: number; left: number; width: number; height: number };
type Found = { stop: Stop; title: string; box: Box; radius: number };
type Place = { side: "below" | "right" | "corner"; top: number; left: number; arrow?: number };
const EDGE = 12;
const GAP = 20;
const SETTLE_MS = 4000;

function find(): { found: Found; element: HTMLElement } | null {
  for (const stop of STOPS) {
    const element = document.querySelector<HTMLElement>(`[data-tour="${stop.target}"]`);
    const r = element?.getBoundingClientRect();
    if (!element || !r || !r.width) continue;
    return {
      element,
      found: {
        stop,
        title: typeof stop.title === "string" ? stop.title : stop.title(element),
        box: { top: Math.round(r.top + window.scrollY), left: Math.round(r.left + window.scrollX), width: Math.round(r.width), height: Math.round(r.height) },
        radius: Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0, r.height / 2),
      },
    };
  }
  return null;
}

function placeFor({ stop, box }: Found, width: number, height: number): Place {
  const vw = document.documentElement.clientWidth;
  const right = box.left + box.width + GAP;
  if (stop.beside && right + width <= vw - EDGE)
    return { side: "right", top: box.top + box.height / 2 - height / 2, left: right };
  const center = box.left + box.width / 2;
  const left = Math.min(Math.max(EDGE, center - width / 2), vw - width - EDGE);
  // Under the button when both fit on the screen. If not (a tall form on a short phone), over the form's
  // top right corner, which is empty, so its fields stay clear.
  if (box.height + GAP + height + 2 * EDGE <= window.innerHeight)
    return { side: "below", top: box.top + box.height + GAP, left, arrow: Math.min(Math.max(26, center - left), width - 26) };
  return { side: "corner", top: Math.max(EDGE, box.top - height + 44), left: vw - width - EDGE };
}

/** Scrolls just enough to show the button and its pop-up together. */
function bringIntoView(box: Box, place: Place, height: number) {
  const top = Math.min(box.top, place.top) - window.scrollY;
  const bottom = Math.max(box.top + box.height, place.top + height) - window.scrollY;
  const over = bottom + EDGE - window.innerHeight;
  const by = top < EDGE ? top - EDGE : over > 0 ? Math.min(over, top - EDGE) : 0;
  if (Math.abs(by) < 1) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: by, behavior: still ? "instant" : "smooth" });
}

export function TourGuide() {
  const on = useTourOn();
  const [found, setFound] = useState<Found | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const seen = useRef<{ element: HTMLElement | null; stop?: string; at: number }>({ element: null, at: 0 });
  const target = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!on) {
      setFound(null);
      return;
    }
    let frame = 0;
    let last = "";
    const look = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = find();
        target.current = next?.element ?? null;
        // The page's own height counts too: when the rest of a page comes in, there is room to scroll that was not there before.
        const now = JSON.stringify(next?.found ?? null) + [window.innerWidth, window.innerHeight, document.documentElement.scrollHeight];
        if (now === last) return;
        last = now;
        setFound(next?.found ?? null);
      });
    };
    look();
    const changes = new MutationObserver(look);
    changes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-tour"] });
    const timer = window.setInterval(look, 400); // fonts and pictures settle without a change to the page
    window.addEventListener("resize", look);
    return () => {
      cancelAnimationFrame(frame);
      changes.disconnect();
      window.clearInterval(timer);
      window.removeEventListener("resize", look);
    };
  }, [on]);

  // The words are in place before the pop-up is, so it is measured at its real size and never jumps.
  useLayoutEffect(() => {
    if (!found || !card.current) {
      setPlace(null);
      return;
    }
    const { offsetWidth, offsetHeight } = card.current;
    const next = placeFor(found, offsetWidth, offsetHeight);
    setPlace(next);
    // Once for each stop, even when two share a box (make a PIN, then enter it), and again while the page is still
    // filling in around it and moves it. After that the page is the parent's to scroll.
    if (seen.current.element !== target.current || seen.current.stop !== found.stop.target)
      seen.current = { element: target.current, stop: found.stop.target, at: Date.now() };
    if (Date.now() - seen.current.at >= SETTLE_MS) return;
    bringIntoView(found.box, next, offsetHeight);
    // A form that opens scrolls itself into view too, and the two can cross. Look once more when both have come to rest.
    const again = window.setTimeout(() => bringIntoView(found.box, next, offsetHeight), 700);
    return () => window.clearTimeout(again);
  }, [found]);

  if (!on || !found) return null;
  const { stop, title, box, radius } = found;
  return (
    <>
      <div
        className="tour-ring"
        aria-hidden="true"
        style={{ top: box.top - 6, left: box.left - 6, width: box.width + 12, height: box.height + 12, borderRadius: radius + 6 }}
      />
      <div
        ref={card}
        className={`tour-card tour-${place?.side ?? "wait"}`}
        role="region"
        aria-label="Quick tour"
        aria-live="polite"
        style={place ? ({ top: place.top, left: place.left, "--tour-arrow": `${place.arrow ?? 0}px` } as React.CSSProperties) : undefined}
      >
        <div className="tour-top">
          <span className="tour-dots" role="img" aria-label={`Step ${stop.at} of ${TOTAL}`}>
            {Array.from({ length: TOTAL }, (_, i) => (
              <i key={i} className={i < stop.at ? "on" : undefined} />
            ))}
          </span>
          {!stop.last && (
            <button type="button" className="tour-skip" aria-label="Skip tour" onClick={finishTour}>
              Skip
            </button>
          )}
        </div>
        <h2>{title}</h2>
        {stop.text && <p>{stop.text}</p>}
        {stop.last && (
          <button type="button" className="tour-done" onClick={finishTour}>
            Got it
          </button>
        )}
      </div>
    </>
  );
}
