"use client";

import type { CardData } from "@/lib/practice-types";
import { PieceShape } from "../../puzzle-piece";
import { DragBoard, Piece, Place } from "../drag";
import { Art, Drawn, DrawnRow, MathText, plainText } from "../math";
import { CardFace, cardLabel, cardSize, element, emptyHoles, filledHoles, FOREST, HoleBoard, type Holes, ORANGE, range } from "./shared";

/* ------------------------------------------------------------------ Match pairs */

type Pairs = { pairs: Record<string, string> };
const TINTS = ["#b7ce63", "#ffd45c", "#f79256", "#d5e59a"];

export const match_pairs = element<Pairs>({
  start: () => ({ pairs: {} }),
  answer: (setup, { pairs }) => (setup.left.every((card: CardData) => pairs[card.id]) ? pairs : null),
  Board: ({ setup, state: { pairs }, set, tell, say }) => {
    const left: CardData[] = setup.left;
    const right: CardData[] = setup.right;
    const used = new Set(Object.values(pairs));
    const partner = (id: string) => right.find((card) => card.id === pairs[id]);
    function join(leftId: string, rightId: string) {
      const next = Object.fromEntries(Object.entries(pairs).filter(([, other]) => other !== rightId));
      next[leftId] = rightId;
      set({ pairs: next });
    }
    return (
      <DragBoard
        tell={tell}
        onPick={(piece) => say(piece.slice(2))}
        className={`px-pairs ${cardSize([...left, ...right])}`}
        onMove={({ piece, to }) => {
          const [side, id] = [piece[0], piece.slice(2)];
          const [toSide, toId] = to ? [to[0], to.slice(2)] : ["", ""];
          if (side === "L" && toSide === "R") join(id, toId);
          else if (side === "R" && toSide === "L") join(toId, id);
          else if (side === "R" && used.has(id))
            set({ pairs: Object.fromEntries(Object.entries(pairs).filter(([, other]) => other !== id)) });
          else return false;
        }}
      >
        <div className="px-pairs-left">
          {left.map((card, index) => {
            const mate = partner(card.id);
            const color = mate ? { ["--piece" as string]: TINTS[index % TINTS.length] } : undefined;
            return (
              <Place key={card.id} id={`L:${card.id}`} label={`with ${cardLabel(card)}`} className={`px-pair${mate ? " px-joined" : ""}`}>
                <Piece id={`L:${card.id}`} label={mate ? `${cardLabel(card)}, matched with ${cardLabel(mate)}` : cardLabel(card)} className="px-card px-puzzle-left" style={color}>
                  <PieceShape edges={[0, 1, 0, 0]} knob={26} radius={14} />
                  <CardFace card={card} />
                </Piece>
                {mate ? (
                  <Piece id={`R:${mate.id}`} label={`${cardLabel(mate)}, matched with ${cardLabel(card)}`} className="px-card px-puzzle-right px-in" style={color}>
                    <PieceShape edges={[0, 0, 0, -1]} knob={26} radius={14} />
                    <CardFace card={mate} />
                  </Piece>
                ) : null}
              </Place>
            );
          })}
        </div>
        <Place id="tray" label="Back with the other cards" className="px-pairs-right">
          {right.map((card) =>
            used.has(card.id) ? null : (
              <Place key={card.id} id={`R:${card.id}`} label={`with ${cardLabel(card)}`} className="px-pair">
                <Piece id={`R:${card.id}`} label={cardLabel(card)} className="px-card px-puzzle-right">
                  <PieceShape edges={[0, 0, 0, -1]} knob={26} radius={14} />
                  <CardFace card={card} />
                </Piece>
              </Place>
            ),
          )}
        </Place>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ Elements with holes to fill */

export const card_drop = element<Holes>({
  start: (setup) => emptyHoles(setup.blanks),
  answer: (_, state) => filledHoles(state),
  Board: ({ setup, ...rest }) => (
    <HoleBoard cards={setup.cards} drawAs={setup.drawAs} {...rest}>
      {(hole) => {
        if (!setup.line) return <div className="px-line">{range(setup.blanks).map(hole)}</div>;
        if (setup.drawAs && !setup.line.includes("___"))
          return (
            <>
              <div className="px-line px-line-shapes"><DrawnRow words={setup.line} size={44} /></div>
              <div className="px-line">{range(setup.blanks).map(hole)}</div>
            </>
          );
        const parts: string[] = setup.line.split("___");
        const holes = parts.length - 1;
        return (
          <div className="px-line">
            {parts.map((part, index) => (
              <span key={index}>
                {part ? <MathText text={part} /> : null}
                {index < holes ? hole(index) : null}
              </span>
            ))}
            {holes < setup.blanks ? range(setup.blanks - holes).map((index) => hole(holes + index)) : null}
          </div>
        );
      }}
    </HoleBoard>
  ),
});

export const number_sentence = element<Holes>({
  start: (setup) => emptyHoles(setup.slots.filter((slot: string) => slot === "___").length),
  answer: (_, state) => filledHoles(state),
  Board: ({ setup, ...rest }) => (
    <HoleBoard cards={setup.cards} className="px-blocks" {...rest}>
      {(hole) => {
        let next = 0;
        return (
          <div className="px-line">
            {(setup.slots as string[]).map((slot, index) =>
              slot === "___" ? hole(next++) : (
                <span key={index} className={`px-block${/^[+−×÷=<>-]$/.test(slot) ? " px-block-sign" : ""}`}>
                  <MathText text={slot} />
                </span>
              ),
            )}
          </div>
        );
      }}
    </HoleBoard>
  ),
});

export const table_fill = element<Holes>({
  start: (setup) => emptyHoles(setup.rows.flat().filter((cell: string | null) => cell === null).length),
  answer: (_, state) => filledHoles(state),
  Board: ({ setup, ...rest }) => {
    const names: string[] = [];
    for (const row of setup.rows as (string | null)[][])
      row.forEach((cell, column) => {
        if (cell === null) names.push(`empty box, ${plainText(row[0] ?? "")} ${plainText(setup.head[column] ?? "")}`.replace(/ +/g, " "));
      });
    return (
      <HoleBoard cards={setup.cards} holeNames={names} {...rest}>
        {(hole) => {
          let next = 0;
          return (
            <table className="px-table">
              <thead>
                <tr>{(setup.head as string[]).map((cell, index) => <th key={index} scope="col"><MathText text={cell} /></th>)}</tr>
              </thead>
              <tbody>
                {(setup.rows as (string | null)[][]).map((row, index) => (
                  <tr key={index}>{row.map((cell, column) => <td key={column}>{cell === null ? hole(next++) : <MathText text={cell} />}</td>)}</tr>
                ))}
              </tbody>
            </table>
          );
        }}
      </HoleBoard>
    );
  },
});

type Bar = { label: string | null; parts: { text: string | null; size: number }[] };
export const bar_model = element<Holes>({
  start: (setup) => emptyHoles(setup.bars.flatMap((bar: Bar) => bar.parts).filter((part: Bar["parts"][number]) => part.text === null).length),
  answer: (_, state) => filledHoles(state),
  Board: ({ setup, ...rest }) => {
    const bars: Bar[] = setup.bars;
    const names = bars.flatMap((bar) => bar.parts.filter((part) => part.text === null).map((_, index) => `empty part ${index + 1} of ${plainText(bar.label ?? "the bar")}`));
    const longest = Math.max(...bars.map((bar) => bar.parts.reduce((sum, part) => sum + part.size, 0)));
    return (
      <HoleBoard cards={setup.cards} holeNames={names} className="px-bars" {...rest}>
        {(hole) => {
          let next = 0;
          return (
            <div className="px-bar-list">
              {bars.map((bar, index) => {
                const size = bar.parts.reduce((sum, part) => sum + part.size, 0);
                return (
                  <div key={index} className="px-bar-row">
                    {bar.label ? <span className="px-bar-label"><MathText text={bar.label} /></span> : null}
                    <div className="px-bar" style={{ width: `${Math.max(22, (size / longest) * 100)}%` }}>
                      {bar.parts.map((part, column) => (
                        <span key={column} className={`px-bar-part px-bar-${index % 3}`} style={{ flexGrow: part.size }}>
                          {part.text === null ? hole(next++) : <MathText text={part.text} />}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        }}
      </HoleBoard>
    );
  },
});

export const pattern_row = element<Holes>({
  start: (setup) => emptyHoles(setup.blanks),
  answer: (_, state) => filledHoles(state),
  Board: ({ setup, ...rest }) => (
    <HoleBoard cards={setup.pieces} drawAs={setup.drawAs ?? undefined} reuse className="px-pattern" {...rest}>
      {(hole) => (
        <div className={`px-line px-row${setup.drawAs === "beads" ? " px-string" : ""}`}>
          {(setup.row as string[]).map((word, index) => (
            <span key={index} className="px-row-piece">{setup.drawAs ? <Drawn word={word} size={46} /> : word}</span>
          ))}
          {range(setup.blanks).map(hole)}
        </div>
      )}
    </HoleBoard>
  ),
});

/* ------------------------------------------------------------------ Sort into bins */

type Bins = { bins: Record<string, string> };
export const sort_bins = element<Bins>({
  start: () => ({ bins: {} }),
  answer: (setup, { bins }) => (setup.cards.every((card: CardData) => bins[card.id]) ? bins : null),
  Board: ({ setup, state: { bins }, set, tell, say }) => {
    const cards: CardData[] = setup.cards;
    const face = (card: CardData, inside: boolean) => (
      <Piece key={card.id} id={card.id} label={cardLabel(card)} className={`px-card${inside ? " px-in" : ""}`}>
        <CardFace card={card} drawAs={setup.drawAs} />
      </Piece>
    );
    return (
      <DragBoard
        tell={tell}
        onPick={say}
        className={`px-sort ${cardSize(cards)}`}
        onMove={({ piece, to }) => {
          const next = { ...bins };
          if (to?.startsWith("bin:")) next[piece] = to.slice(4);
          else if (next[piece]) delete next[piece];
          else return false;
          set({ bins: next });
        }}
      >
        <Place id="tray" label="Back in the pile" className="px-tray px-pile">
          {cards.filter((card) => !bins[card.id]).map((card) => face(card, false))}
        </Place>
        <div className="px-bins" data-count={setup.bins.length}>
          {(setup.bins as CardData[]).map((bin, index) => {
            const inside = cards.filter((card) => bins[card.id] === bin.id);
            return (
              <Place key={bin.id} id={`bin:${bin.id}`} label={`in ${cardLabel(bin)}`} className={`px-bin px-bin-${index}`}>
                <div className="px-bin-cards">{inside.map((card) => face(card, true))}</div>
                <button type="button" className="px-bin-name" aria-label={`${cardLabel(bin)}, ${inside.length} inside`} onClick={() => say(bin.id)}>
                  <MathText text={bin.text ?? ""} />
                </button>
              </Place>
            );
          })}
        </div>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ Put in order */

type Order = { order: string[]; moved: boolean };
export const put_in_order = element<Order>({
  start: (setup) => ({ order: setup.cards.map((card: CardData) => card.id), moved: false }),
  answer: (_, state) => (state.moved ? state.order : null),
  Board: ({ setup, state: { order }, set, tell, say }) => {
    const byId = new Map<string, CardData>(setup.cards.map((card: CardData) => [card.id, card]));
    function put(piece: string, to: string, trade: boolean) {
      const next = [...order];
      const [from, target] = [next.indexOf(piece), next.indexOf(to)];
      if (from === target) return false;
      if (trade) [next[from], next[target]] = [next[target], next[from]];
      else next.splice(target, 0, ...next.splice(from, 1));
      set({ order: next, moved: true });
      return true;
    }
    return (
      <DragBoard
        tell={tell}
        onPick={say}
        className={`px-order ${cardSize(setup.cards)}`}
        onMove={({ piece, to, tapped }) => (to ? put(piece, to, tapped) : false)}
      >
        <span className="px-order-end">{setup.first}</span>
        <div className="px-track">
          {order.map((id, index) => {
            const card = byId.get(id)!;
            return (
              <Place key={id} id={id} label={`place ${index + 1}`} className="px-stop">
                <Piece
                  id={id}
                  label={`${cardLabel(card)}, place ${index + 1} of ${order.length}`}
                  className="px-card"
                  onKey={(event) => {
                    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
                    const other = by ? order[index + by] : undefined;
                    if (!by || !other) return;
                    event.preventDefault();
                    put(id, other, true);
                    tell(`${cardLabel(card)} is now in place ${index + 1 + by}.`);
                  }}
                >
                  <CardFace card={card} />
                </Piece>
              </Place>
            );
          })}
        </div>
        <span className="px-order-end">{setup.last}</span>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ Tap all that fit, Tap a digit */

type Taps = { on: string[] };
const flip = (on: string[], id: string) => (on.includes(id) ? on.filter((other) => other !== id) : [...on, id]);

export const tap_all = element<Taps>({
  start: () => ({ on: [] }),
  answer: (_, { on }) => (on.length ? on : null),
  Board: ({ setup, state: { on }, set, say }) => (
    <div className={`px-board px-taps ${cardSize(setup.cards)}${setup.keepOrder ? " px-keep-order" : ""}`}>
      {(setup.cards as CardData[]).map((card) => (
        <button
          key={card.id}
          type="button"
          data-piece={card.id}
          className={`px-card px-tap${on.includes(card.id) ? " px-on" : ""}`}
          aria-pressed={on.includes(card.id)}
          aria-label={cardLabel(card)}
          onClick={() => {
            say(card.id);
            set({ on: flip(on, card.id) });
          }}
        >
          <CardFace card={card} />
        </button>
      ))}
    </div>
  ),
});

export const tap_digit = element<Taps>({
  start: () => ({ on: [] }),
  answer: (_, { on }) => (on.length ? on : null),
  Board: ({ setup, state: { on }, set }) => {
    const digits = new Set((setup.digits as CardData[]).map((digit) => digit.id));
    return (
      <div className="px-board px-digits">
        {[...(setup.number as string)].map((sign, index) => {
          const id = `d${index}`;
          return digits.has(id) ? (
            <button
              key={id}
              type="button"
              className={`px-digit${on.includes(id) ? " px-on" : ""}`}
              aria-pressed={on.includes(id)}
              aria-label={`${sign}, place ${index + 1} in ${setup.number}`}
              onClick={() => set({ on: flip(on, id) })}
            >
              {sign}
            </button>
          ) : (
            <span key={id} className="px-comma">{sign}</span>
          );
        })}
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Put it in place */

type Spot = { spot: string | null };
/** Where each place sits, as a share of the scene. */
const SPOTS: Record<string, { left: string; top: string }> = {
  above: { left: "50%", top: "13%" },
  below: { left: "50%", top: "87%" },
  "next to": { left: "87%", top: "56%" },
  "in front of": { left: "50%", top: "62%" },
  behind: { left: "25%", top: "38%" },
};

function Big({ name }: { name: string }) {
  if (name !== "table") return <Art thing={name} className="px-scene-big" />;
  return (
    <svg className="px-scene-big" viewBox="0 0 200 200" aria-hidden="true">
      <path d="M42 84V186M158 84V186" stroke={FOREST} strokeWidth="13" strokeLinecap="round" />
      <rect x="14" y="62" width="172" height="26" rx="9" fill={ORANGE} stroke={FOREST} strokeWidth="5" />
    </svg>
  );
}

export const place_it = element<Spot>({
  start: () => ({ spot: null }),
  answer: (_, { spot }) => spot,
  Board: ({ setup, state: { spot }, set, tell }) => {
    const thing = (inside: boolean) => (
      <Piece id="thing" label={setup.thing} className={`px-thing px-thing-big${inside ? " px-in" : ""}`}>
        <Art thing={setup.art} />
      </Piece>
    );
    return (
      <DragBoard
        tell={tell}
        className="px-place-it"
        onMove={({ to }) => {
          if (!to && !spot) return false;
          set({ spot: to && to !== "tray" ? to : null });
        }}
      >
        <Place id="tray" label="off to the side" className="px-wait">{spot ? null : thing(false)}</Place>
        <div className="px-scene">
          <Big name={setup.by} />
          <span className="sr-only">{setup.by}</span>
          {(setup.spots as { id: string; where: string }[]).map((place) => (
            <Place
              key={place.id}
              id={place.id}
              label={`${place.where} the ${setup.by}`}
              button={spot !== place.id}
              className={`px-spot px-spot-${place.where.replaceAll(" ", "-")}${spot === place.id ? " px-full" : ""}`}
              style={SPOTS[place.where]}
            >
              {spot === place.id ? thing(true) : null}
            </Place>
          ))}
        </div>
      </DragBoard>
    );
  },
});
