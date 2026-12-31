"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { pop } from "./sound";

/**
 * One way to move things, shared by every element: drag a piece, or tap it and tap where it goes, or do the same
 * with Tab and Enter. A piece dropped near a place snaps in. Dropped nowhere, it floats back.
 */
type Move = { piece: string; to: string | null; label: string; tapped: boolean; x: number; y: number };
type Board = {
  picked: { id: string; label: string } | null;
  pick: (id: string, label: string) => void;
  drop: (to: string, label: string, point?: { x: number; y: number }) => boolean;
  carried: (move: Omit<Move, "tapped">) => void;
  hear: (id: string) => void;
  root: React.RefObject<HTMLDivElement | null>;
};
const BoardContext = createContext<Board | null>(null);
const NEAR = 56;

export function DragBoard({
  onMove,
  onPick,
  tell,
  className,
  children,
}: {
  /** `to` is null when a piece was dropped nowhere. Return false to send it back. */
  onMove: (move: Move) => boolean | void;
  /** A piece was tapped or lifted: kindergarten to grade 2 hear it. */
  onPick?: (piece: string) => void;
  tell: (text: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<{ id: string; label: string } | null>(null);
  const latest = useRef(onMove);
  latest.current = onMove;
  const hear = useRef(onPick);
  hear.current = onPick;

  const pick = useCallback(
    (id: string, label: string) => {
      setPicked((now) => (now?.id === id ? null : { id, label }));
      pop(true);
      hear.current?.(id);
      tell(`Picked up ${label}. Now choose where it goes.`);
    },
    [tell],
  );
  const drop = useCallback(
    (to: string, label: string, point = { x: 0, y: 0 }) => {
      if (!picked) return false;
      const went = latest.current({ piece: picked.id, to, label: picked.label, tapped: true, ...point }) !== false;
      setPicked(null);
      if (went) {
        pop();
        tell(`${picked.label}: ${label}.`);
      }
      return true;
    },
    [picked, tell],
  );
  const carried = useCallback(
    (move: Omit<Move, "tapped">) => {
      setPicked(null);
      if (latest.current({ ...move, tapped: false }) !== false && move.to) pop();
    },
    [],
  );
  const say = useCallback((id: string) => hear.current?.(id), []);
  const value = useMemo(() => ({ picked, pick, drop, carried, hear: say, root }), [picked, pick, drop, carried, say]);
  return (
    <BoardContext.Provider value={value}>
      <div
        ref={root}
        className={`px-board${picked ? " px-choosing" : ""}${className ? ` ${className}` : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape" && picked) setPicked(null);
        }}
      >
        {children}
      </div>
    </BoardContext.Provider>
  );
}

function useBoard() {
  const board = useContext(BoardContext);
  if (!board) throw new Error("A piece needs a DragBoard around it");
  return board;
}
export const usePicked = () => useBoard().picked;

/** The place under a point: the smallest one it is inside, or else the closest one nearby. */
function placeAt(root: HTMLElement, piece: HTMLElement, x: number, y: number): HTMLElement | null {
  let best: HTMLElement | null = null;
  let score = Infinity;
  for (const place of root.querySelectorAll<HTMLElement>("[data-drop]")) {
    if (piece.contains(place)) continue;
    const box = place.getBoundingClientRect();
    if (!box.width) continue;
    const away = Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
    // Inside beats near, and a small place inside a big one beats the big one.
    const value = away === 0 ? (box.width * box.height) / 1e7 : 1 + away;
    if (away <= NEAR && value < score) {
      best = place;
      score = value;
    }
  }
  return best;
}

export function Piece({
  id,
  label,
  onTap,
  onKey,
  className = "",
  style,
  children,
}: {
  id: string;
  label: string;
  /** For pieces that go straight in when tapped, with no second tap. */
  onTap?: () => void;
  onKey?: (event: React.KeyboardEvent) => void;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const board = useBoard();
  const start = useRef<{ x: number; y: number; scroll: number; moving: boolean; over: HTMLElement | null } | null>(null);
  const moved = useRef(false);
  const held = board.picked?.id === id;

  function letGo(element: HTMLElement) {
    const now = start.current;
    start.current = null;
    if (now?.over) delete now.over.dataset.over;
    board.root.current?.classList.remove("px-carrying");
    element.classList.remove("px-lifted");
    element.style.transform = "";
  }

  return (
    <button
      type="button"
      className={`px-piece${held ? " px-picked" : ""}${className ? ` ${className}` : ""}`}
      style={style}
      aria-label={label}
      aria-pressed={onTap ? undefined : held}
      data-piece={id}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        moved.current = false;
        start.current = { x: event.clientX, y: event.clientY, scroll: window.scrollY, moving: false, over: null };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const now = start.current;
        const element = event.currentTarget;
        const root = board.root.current;
        if (!now || !root) return;
        const dx = event.clientX - now.x;
        if (!now.moving) {
          if (Math.hypot(dx, event.clientY - now.y) < 7) return;
          now.moving = true;
          moved.current = true;
          element.classList.add("px-lifted");
          root.classList.add("px-carrying");
          pop(true);
        }
        // A long board on a phone scrolls while a piece is carried to its edge.
        if (event.clientY < 56) window.scrollBy(0, -10);
        else if (event.clientY > window.innerHeight - 40) window.scrollBy(0, 10);
        const dy = event.clientY - now.y + (window.scrollY - now.scroll);
        element.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx < 0 ? -4 : 4}deg) scale(1.06)`;
        const over = placeAt(root, element, event.clientX, event.clientY);
        if (over !== now.over) {
          if (now.over) delete now.over.dataset.over;
          if (over) over.dataset.over = "true";
          now.over = over;
        }
      }}
      onPointerUp={(event) => {
        const now = start.current;
        const element = event.currentTarget;
        letGo(element);
        if (!now?.moving) return;
        board.carried({ piece: id, to: now.over?.dataset.drop ?? null, label, x: event.clientX, y: event.clientY });
      }}
      onPointerCancel={(event) => letGo(event.currentTarget)}
      onKeyDown={onKey}
      onClick={(event) => {
        event.stopPropagation();
        if (moved.current) {
          moved.current = false; // the click a drag ends with
          return;
        }
        if (onTap) {
          pop();
          onTap();
          return;
        }
        // Another piece is picked up, and this one is already in a place: they trade.
        const place = event.currentTarget.closest<HTMLElement>("[data-drop]");
        if (board.picked && !held && place) {
          board.hear(id); // the second card of a pair says its words too
          board.drop(place.dataset.drop!, place.dataset.label ?? label, { x: event.clientX, y: event.clientY });
        } else board.pick(id, label);
      }}
    >
      {children}
    </button>
  );
}

/** Somewhere a piece can go. With `button` it is one empty hole; otherwise it holds its own content. */
export function Place({
  id,
  label,
  button,
  className = "",
  style,
  children,
}: {
  id: string;
  label: string;
  button?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  const board = useBoard();
  if (button)
    return (
      <button
        type="button"
        className={`px-place ${className}`}
        style={style}
        data-drop={id}
        data-label={label}
        aria-label={label}
        onClick={(event) => board.drop(id, label, { x: event.clientX, y: event.clientY })}
      >
        {children}
      </button>
    );
  return (
    <div
      className={`px-place ${className}`}
      style={style}
      data-drop={id}
      data-label={label}
      onClick={(event) => board.drop(id, label, { x: event.clientX, y: event.clientY })}
    >
      {children}
    </div>
  );
}

/** Pointer handlers for a drawing the kid pulls on. `onPoint` gets the point in the drawing's own numbers. */
export function useSlide(onPoint: (point: { x: number; y: number }, first: boolean) => void) {
  const latest = useRef(onPoint);
  latest.current = onPoint;
  const send = (event: React.PointerEvent<SVGElement>, first: boolean) => {
    const drawing = event.currentTarget.ownerSVGElement ?? (event.currentTarget as SVGSVGElement);
    const matrix = drawing.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    latest.current({ x, y }, first);
  };
  return {
    onPointerDown(event: React.PointerEvent<SVGElement>) {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      pop(true);
      send(event, true);
    },
    onPointerMove(event: React.PointerEvent<SVGElement>) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) send(event, false);
    },
    onPointerUp(event: React.PointerEvent<SVGElement>) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) pop();
    },
  };
}

/** What a handle needs to work from a keyboard and a screen reader. */
export function sliderProps(label: string, value: number, most: number, text: string, move: (to: number) => void, least = 0) {
  return {
    role: "slider",
    tabIndex: 0,
    "aria-label": label,
    "aria-valuemin": least,
    "aria-valuemax": most,
    "aria-valuenow": value,
    "aria-valuetext": text,
    onKeyDown(event: React.KeyboardEvent) {
      const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
      if (!by) return;
      event.preventDefault();
      move(Math.min(most, Math.max(least, value + by)));
    },
  };
}

/** − and + for anything that slides: dragging is never the only way. */
export function Stepper({ label, onMinus, onPlus, minusOff, plusOff, children }: {
  label: string;
  onMinus: () => void;
  onPlus: () => void;
  minusOff?: boolean;
  plusOff?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="px-stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`${label}: less`} disabled={minusOff} onClick={() => { pop(); onMinus(); }}>−</button>
      {children ? <span>{children}</span> : null}
      <button type="button" aria-label={`${label}: more`} disabled={plusOff} onClick={() => { pop(); onPlus(); }}>+</button>
    </div>
  );
}
