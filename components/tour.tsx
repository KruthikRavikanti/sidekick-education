"use client";

/* A quick tour for a new family: where to add a child, how to open their space, and where their
   work goes. Each stop points at the real button and moves on when the parent presses it.
   It never covers anything: the card lets clicks through everywhere but its own buttons.
   It starts by itself while a family has no child yet, and "Take the quick tour" replays it.
   Where the tour is lives in this browser only (localStorage). */

import { useEffect, useState } from "react";

export type TourStep = "welcome" | "parent" | "add-child" | "switch" | "pick-child" | "upload" | "done";

const KEY = "sidekick.tour";
const EVENT = "sidekick-tour";
export const TOUR_STOPS = 5;

export function readTour(): TourStep | null {
  try {
    return (localStorage.getItem(KEY) as TourStep | null) || null;
  } catch {
    return null;
  }
}

export function setTour(step: TourStep) {
  try {
    localStorage.setItem(KEY, step);
  } catch {
    // Without storage the tour still moves on for this page.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: step }));
}

/** Moves the tour on only when it is at `from`, so a button press outside the tour changes nothing. */
export function advanceTour(from: TourStep, to: TourStep) {
  if (readTour() === from) setTour(to);
}

export function useTour(): TourStep | null {
  const [step, setStep] = useState<TourStep | null>(null);
  useEffect(() => {
    const sync = (event?: Event) => {
      const detail = event instanceof CustomEvent ? (event.detail as TourStep) : null;
      setStep(detail || readTour());
    };
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);   // another tab moved the tour on
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return step;
}

type Place = { ring: { top: number; left: number; width: number; height: number }; card: { top: number; left: number } };
const CARD_WIDTH = 320;
const GAP = 14;

function placeFor(target: Element, cardHeight: number): Place | null {
  const r = target.getBoundingClientRect();
  if (!r.width && !r.height) return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(CARD_WIDTH, vw - 24);
  const clampLeft = (left: number) => Math.min(Math.max(12, left), vw - width - 12);
  let top: number;
  let left = clampLeft(r.left + r.width / 2 - width / 2);
  if (r.bottom + GAP + cardHeight <= vh - 12) {
    top = r.bottom + GAP;   // below the button
  } else if (r.width >= 2 * width + 40 && r.height >= cardHeight + 40) {
    // A wide panel: in its empty lower right corner, so nothing above it is covered.
    top = Math.max(r.top + 16, Math.min(r.bottom, vh - 12) - cardHeight - 16);
    left = clampLeft(r.right - width - 20);
  } else if (r.top - GAP - cardHeight >= 12) {
    top = r.top - GAP - cardHeight;   // above it
  } else {
    top = vh - cardHeight - 12;   // no room around it (a tall card on a phone): along the bottom of the screen
  }
  return {
    ring: { top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 },
    card: { top, left },
  };
}

/** Brings a stop's button into view once, when the stop first shows. */
function bringIntoView(element: Element) {
  const r = element.getBoundingClientRect();
  const vh = window.innerHeight;
  if (r.top >= 64 && r.bottom <= vh - 16) return;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (r.height < vh - 180) element.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
  else window.scrollBy({ top: r.top - 80, behavior: smooth ? "smooth" : "auto" });
}

/** One stop of the tour, shown beside `target` while the tour is at `step`. Nothing shows when the target is not on the page. */
export function TourSpot({
  step,
  at,
  target,
  title,
  children,
  next,
}: {
  step: TourStep;
  at: number;
  target: string;
  title: string;
  children: React.ReactNode;
  next?: { label: string; to: TourStep };
}) {
  const current = useTour();
  const [place, setPlace] = useState<Place | null>(null);
  const [card, setCard] = useState<HTMLDivElement | null>(null);
  const showing = current === step;
  useEffect(() => {
    if (!showing) {
      setPlace(null);
      return;
    }
    let frame = 0;
    let shown: Element | null = null;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const element = document.querySelector(target);
        if (element && element !== shown) {
          shown = element;
          bringIntoView(element);
        }
        setPlace(element ? placeFor(element, card?.offsetHeight || 170) : null);
      });
    };
    measure();
    // Pages settle after data loads, so look again now and then as well as on scroll and resize.
    const timer = window.setInterval(measure, 500);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [showing, target, card]);
  if (!showing || !place) return null;
  return (
    <>
      <div className="tour-ring" aria-hidden="true" style={place.ring} />
      <div
        ref={setCard}
        className="tour-card"
        role="region"
        aria-label="Quick tour"
        style={{ top: place.card.top, left: place.card.left }}
      >
        <p className="tour-count">
          Quick tour · {at} of {TOUR_STOPS}
        </p>
        <h2>{title}</h2>
        <p>{children}</p>
        <div className="tour-actions">
          {next && (
            <button type="button" className="tour-next" onClick={() => setTour(next.to)}>
              {next.label}
            </button>
          )}
          <button type="button" className="tour-skip" onClick={() => setTour("done")}>
            Skip tour
          </button>
        </div>
      </div>
    </>
  );
}

/** The first stop: a card in the page itself, above the profiles, so it never sits on top of them. */
export function TourWelcome() {
  const current = useTour();
  if (current !== "welcome") return null;
  return (
    <section className="tour-welcome" aria-label="Quick tour">
      <div>
        <p className="tour-count">Quick tour · 1 of {TOUR_STOPS}</p>
        <h2>Welcome to Sidekick!</h2>
        <p>Here’s how to get your child started. It takes about a minute: add them, open their space, and upload a page of their schoolwork.</p>
      </div>
      <div className="tour-actions">
        <button type="button" className="tour-next" onClick={() => setTour("parent")}>
          Show me
        </button>
        <button type="button" className="tour-skip" onClick={() => setTour("done")}>
          Skip tour
        </button>
      </div>
    </section>
  );
}

/** Replays the tour from the start. */
export function TourReplay() {
  return (
    <button type="button" className="text-button tour-replay" onClick={() => setTour("welcome")}>
      Take the quick tour
    </button>
  );
}
