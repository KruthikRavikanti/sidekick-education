"use client";

import { useSyncExternalStore } from "react";
import type { CardData, PracticeQuestion } from "@/lib/practice-types";
import { DrawnRow, MathText, Picture, plainText } from "../math";
import { DragBoard, Piece, Place } from "../drag";

export type BoardProps<S> = {
  q: PracticeQuestion;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setup: any;
  young: boolean;
  state: S;
  set: (next: S) => void;
  /** Said by a screen reader. */
  tell: (text: string) => void;
  /** Said out loud when a card is tapped, for kindergarten to grade 2. */
  say: (id: string) => void;
};
/**
 * One element. `start` is the board as it opens, `answer` is what it saves (null until the board is ready),
 * and `Board` draws it. The state is plain data, so a half finished board can be kept on the device.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PuzzleElement<S = any> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  start: (setup: any) => S;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  answer: (setup: any, state: S) => unknown | null;
  Board: (props: BoardProps<S>) => React.ReactNode;
};
/** Only here so each element's state type is checked where it is written. */
export const element = <S,>(definition: PuzzleElement<S>) => definition;

export const FOREST = "#054a29";
export const LIME = "#b7ce63";
export const ORANGE = "#f79256";
export const SUN = "#ffd45c";
export const SAND = "#e9dfc8";
export const CREAM = "#fff9f0";
export const range = (count: number) => Array.from({ length: Math.max(0, count) }, (_, index) => index);
export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const small = "(max-width: 760px)";
function watch(changed: () => void) {
  const query = window.matchMedia(small);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
}
/** On a phone a long line is drawn shorter, so its numbers stay big enough to read. */
export const useNarrow = () => useSyncExternalStore(watch, () => window.matchMedia(small).matches, () => false);

export const cardLabel = (card: CardData) => plainText(card.text ?? card.pictureNote ?? "picture");
export function CardFace({ card, drawAs }: { card: CardData; drawAs?: string }) {
  if (card.picture) return <Picture className="px-card-picture" src={card.picture} alt={card.pictureNote ?? ""} />;
  return drawAs ? <DrawnRow words={card.text ?? ""} size={30} /> : <MathText text={card.text ?? ""} />;
}
/** How a card is sized: a lone number can be big, a sentence can't. */
export const cardSize = (cards: CardData[]) => {
  if (cards.some((card) => card.picture)) return "px-cards-picture";
  const longest = Math.max(...cards.map((card) => plainText(card.text ?? "").length));
  return longest > 22 ? "px-cards-long" : longest > 9 ? "px-cards-words" : "px-cards-short";
};

/** The words of a piece of a number line, a graph or a grid. */
export function Mark({ x, y, text, size = 20, anchor = "middle" }: { x: number; y: number; text: string; size?: number; anchor?: "start" | "middle" | "end" }) {
  const match = /^(−?)(\d*)\{(\d+)\|(\d+)\}$/.exec(text);
  if (!match)
    return (
      <text x={x} y={y} fontSize={size} textAnchor={anchor} className="px-svg-text">
        {text}
      </text>
    );
  const [, sign, whole, top, bottom] = match;
  const small = size * 0.82;
  const lead = `${sign}${whole}`;
  const wide = small * 0.62 * Math.max(top.length, bottom.length);
  const shift = lead ? size * 0.3 * lead.length : 0;
  return (
    <g className="px-svg-text">
      {lead ? <text x={x - wide / 2 - 2} y={y + size * 0.45} fontSize={size} textAnchor="middle">{lead}</text> : null}
      <text x={x + shift} y={y - 1} fontSize={small} textAnchor="middle">{top}</text>
      <line x1={x + shift - wide / 2} x2={x + shift + wide / 2} y1={y + 4} y2={y + 4} stroke={FOREST} strokeWidth={2.2} />
      <text x={x + shift} y={y + small + 3} fontSize={small} textAnchor="middle">{bottom}</text>
    </g>
  );
}

/**
 * Cards that go in holes: Drop a card, Build a number sentence, Fill in the table, Fill in the bars, Finish the pattern.
 * `holes` has the card in each hole. A card dropped on a full hole takes its place, and the old one goes back.
 */
export type Holes = { holes: (string | null)[] };
export const emptyHoles = (count: number): Holes => ({ holes: range(count).map(() => null) });
export const filledHoles = (state: Holes) => (state.holes.every(Boolean) ? state.holes : null);

export function HoleBoard({
  cards,
  state,
  set,
  tell,
  say,
  drawAs,
  reuse = false,
  holeNames,
  className,
  tray,
  children,
}: {
  cards: CardData[];
  drawAs?: string;
  /** Pieces that never run out (Finish the pattern). */
  reuse?: boolean;
  holeNames?: string[];
  className?: string;
  tray?: React.ReactNode;
  children: (hole: (index: number) => React.ReactNode) => React.ReactNode;
} & Pick<BoardProps<Holes>, "state" | "set" | "tell" | "say">) {
  const { holes } = state;
  const byId = new Map(cards.map((card) => [card.id, card]));
  const one = holes.length === 1;
  const name = (index: number) => holeNames?.[index] ?? (one ? "the empty spot" : `empty spot ${index + 1}`);

  function hole(index: number) {
    const card = holes[index] ? byId.get(holes[index]) : undefined;
    return (
      <Place key={`hole${index}`} id={`@${index}`} label={card ? name(index).replace("empty ", "") : name(index)} button={!card} className={`px-hole${card ? " px-full" : ""}`}>
        {card ? (
          <Piece id={`@${index}`} label={cardLabel(card)} className="px-card px-in">
            <CardFace card={card} drawAs={drawAs} />
          </Piece>
        ) : null}
      </Place>
    );
  }
  return (
    <DragBoard
      tell={tell}
      onPick={(piece) => say(piece.startsWith("@") ? holes[Number(piece.slice(1))] ?? "" : piece)}
      className={`px-holes ${cardSize(cards)}${className ? ` ${className}` : ""}`}
      onMove={({ piece, to }) => {
        const next = [...holes];
        const from = piece.startsWith("@") ? Number(piece.slice(1)) : null;
        const target = to?.startsWith("@") ? Number(to.slice(1)) : null;
        if (target === null) {
          if (from === null) return false;
          next[from] = null; // back to the tray
        } else if (from === null) next[target] = piece;
        else [next[from], next[target]] = [next[target], next[from]];
        set({ holes: next });
      }}
    >
      {children(hole)}
      <Place id="tray" label="Back with the other cards" className="px-tray">
        {cards.map((card) =>
          !reuse && holes.includes(card.id) ? null : (
            <Piece key={card.id} id={card.id} label={cardLabel(card)} className="px-card">
              <CardFace card={card} drawAs={drawAs} />
            </Piece>
          ),
        )}
        {tray}
      </Place>
    </DragBoard>
  );
}
