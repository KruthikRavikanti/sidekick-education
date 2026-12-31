"use client";

import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { piecePath, pieceWall, type Edges } from "@/lib/piece";

/** The size of the box an element sits in, kept up to date. Zero until it is measured. */
function useBox<T extends Element>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const measure = () =>
      setBox((now) =>
        now.width === parent.offsetWidth && now.height === parent.offsetHeight
          ? now
          : { width: parent.offsetWidth, height: parent.offsetHeight },
      );
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(parent);
    return () => watch.disconnect();
  }, []);
  return [ref, box] as const;
}

const NARROW = "(max-width: 760px)";
/** On a narrow screen pieces stack, so their tabs point down instead of sideways. */
export function useNarrow() {
  return useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(NARROW);
      media.addEventListener("change", changed);
      return () => media.removeEventListener("change", changed);
    },
    () => window.matchMedia(NARROW).matches,
    () => false,
  );
}

const SHADES = { orange: ["#ffab74", "#f79256", "#ec7e3f"], lime: ["#cbe07c", "#b7ce63", "#a3bc4c"] } as const;

/** The shape of a puzzle piece behind whatever is in the box around it. It is drawn at that box's own size, so a tab
    is never stretched, and the tabs reach outside the box without changing the layout. */
export function PieceShape({
  edges,
  shade,
  knob = 58,
  radius = 24,
}: {
  edges: Edges;
  // Without a shade the piece takes its color from the CSS property --piece.
  shade?: keyof typeof SHADES;
  knob?: number;
  radius?: number;
}) {
  const [ref, { width, height }] = useBox<SVGSVGElement>();
  const id = useId();
  return (
    <svg ref={ref} className="piece-shape" width={width || 1} height={height || 1} aria-hidden="true" focusable="false">
      {shade && (
        <linearGradient id={id} x2="0.4" y2="1">
          {SHADES[shade].map((color, index) => (
            <stop key={color} offset={[0, 0.55, 1][index]} stopColor={color} />
          ))}
        </linearGradient>
      )}
      {width > 0 && (
        <path d={piecePath(width, height, edges, knob, radius)} style={{ fill: shade ? `url(#${id})` : "var(--piece, #fff)" }} />
      )}
    </svg>
  );
}

/** A wall of small pieces, one for each thing counted. As many as fit go in a row. */
export function PieceWall({
  pieces,
  size,
  className = "",
}: {
  pieces: { key: string; className: string; name?: string }[];
  size: number;
  className?: string;
}) {
  const [ref, { width }] = useBox<SVGSVGElement>();
  // Whole pieces only, each a little wider or narrower than asked so a full row ends at the edge.
  const columns = Math.max(1, Math.round(width / size));
  const across = width ? Math.min(width / columns, size * 1.25) : size;
  const down = size * 0.92;
  const shapes = width ? pieceWall(pieces.length, columns, across, down, size * 0.27) : [];
  const rows = Math.ceil(pieces.length / columns);
  return (
    <svg ref={ref} className={`piece-wall ${className}`} width={width || 1} height={width ? rows * down + 2 : 1} aria-hidden="true" focusable="false">
      {shapes.map((d, index) => (
        <path key={pieces[index].key} d={d} className={pieces[index].className} data-piece-of={pieces[index].key}>
          {pieces[index].name ? <title>{pieces[index].name}</title> : null}
        </path>
      ))}
    </svg>
  );
}

/** Ten small pieces in a row, one for each puzzle: what is done, the one open now, and what is to come. */
export function PieceStrip({ total, done, label, className }: { total: number; done: number; label: string; className: (index: number) => string }) {
  const [w, h] = [44, 34];
  return (
    <svg className="piece-strip" viewBox={`-1 -1 ${total * w + 2} ${h + 2}`} role="img" aria-label={label} data-done={done}>
      {/* Back to front, so each tab lies on top of the piece after it. */}
      {Array.from({ length: total }, (_, at) => total - 1 - at).map((index) => (
        <path
          key={index}
          className={className(index)}
          d={piecePath(w, h, [0, index < total - 1 ? 1 : 0, 0, index ? -1 : 0], 12, 0, index * w, 0)}
        />
      ))}
    </svg>
  );
}

/** One of the two friends' faces, drawn on their piece. */
export function PieceFace({ who }: { who: "orange" | "lime" }) {
  return <img className="piece-face" src={`/look/face-${who}.svg`} width={84} height={63} alt="" />;
}
