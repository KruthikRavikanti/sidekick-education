"use client";

import { DragBoard, Piece, Place, sliderProps, Stepper, useSlide } from "../drag";
import { Art } from "../math";
import { clamp, CREAM, element, FOREST, LIME, ORANGE, range, SAND, SUN } from "./shared";

/* ------------------------------------------------------------------ Move things in */

/** Which things are inside, by number. The first `start` begin inside. */
type Inside = { inside: number[]; moved: boolean };
export const move_things = element<Inside>({
  start: (setup) => ({ inside: range(setup.start), moved: false }),
  answer: (_, { inside, moved }) => (moved ? [String(inside.length)] : null),
  Board: ({ setup, state: { inside }, set, tell }) => {
    const all = range(setup.start + setup.pile);
    function send(id: number, to: boolean) {
      if (inside.includes(id) === to) return;
      set({ inside: to ? [...inside, id] : inside.filter((other) => other !== id), moved: true });
      tell(`${to ? "In" : "Out of"} the ${setup.place}.`);
    }
    const thing = (id: number, within: boolean) => (
      <Piece key={id} id={String(id)} label={`${setup.thing}, ${within ? "in" : "outside"} the ${setup.place}`} className={`px-thing${within ? " px-in" : ""}`} onTap={() => send(id, !within)}>
        <Art thing={setup.art} />
      </Piece>
    );
    return (
      <DragBoard
        tell={tell}
        className="px-move"
        onMove={({ piece, to }) => {
          if (!to && !inside.includes(Number(piece))) return false;
          send(Number(piece), to === "in");
        }}
      >
        <Place id="out" label={`outside the ${setup.place}`} className="px-outside">
          {all.filter((id) => !inside.includes(id)).map((id) => thing(id, false))}
        </Place>
        <Place id="in" label={`in the ${setup.place}`} className={`px-inside px-in-${String(setup.place).replaceAll(" ", "-")}`}>
          <div className="px-inside-things">{inside.map((id) => thing(id, true))}</div>
          <span className="px-place-name">{setup.place}</span>
        </Place>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ One for each */

type Each = { each: number[]; moved: boolean };
export const one_each = element<Each>({
  start: (setup) => ({ each: range(setup.count).map(() => 0), moved: false }),
  answer: (_, { each, moved }) => (moved && each.some(Boolean) ? each : null),
  Board: ({ setup, state: { each }, set, tell }) => {
    const left = setup.pile - each.reduce((sum, count) => sum + count, 0);
    const change = (index: number, by: number) => set({ each: each.map((count, place) => (place === index ? count + by : count)), moved: true });
    return (
      <DragBoard
        tell={tell}
        className="px-one-each"
        onMove={({ piece, to }) => {
          const from = piece.startsWith("at:") ? Number(piece.split(":")[1]) : null;
          const target = to?.startsWith("who:") ? Number(to.slice(4)) : null;
          if (from === null && target === null) return false;
          set({
            each: each.map((count, place) => count - (place === from ? 1 : 0) + (place === target ? 1 : 0)),
            moved: true,
          });
        }}
      >
        <div className="px-animals">
          {each.map((count, index) => (
            <Place key={index} id={`who:${index}`} label={`${setup.who} ${index + 1}`} className="px-animal">
              <button
                type="button"
                className="px-animal-face"
                aria-label={`${setup.who} ${index + 1}, ${count ? `has ${count}` : "has none"}`}
                onClick={(event) => {
                  event.stopPropagation();
                  if (count) change(index, -count);
                  else if (left) change(index, 1);
                }}
              >
                <Art thing={setup.whoArt} />
              </button>
              <span className="px-dish">
                {range(count).map((place) => (
                  <Piece key={place} id={`at:${index}:${place}`} label={`${setup.thing} by ${setup.who} ${index + 1}`} className="px-thing px-in" onTap={() => change(index, -1)}>
                    <Art thing={setup.art} />
                  </Piece>
                ))}
              </span>
            </Place>
          ))}
        </div>
        <Place id="tray" label="back in the pile" className="px-tray px-heap">
          {range(left).map((index) => (
            <Piece key={index} id={`pile:${index}`} label={setup.thing} className="px-thing">
              <Art thing={setup.art} />
            </Piece>
          ))}
        </Place>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ Ten frame */

type Dots = { on: boolean[]; moved: boolean };
export const ten_frame = element<Dots>({
  start: (setup) => ({ on: range(setup.frames * 10).map((index) => index < setup.start), moved: false }),
  answer: (_, { on, moved }) => (moved ? [String(on.filter(Boolean).length)] : null),
  Board: ({ setup, state: { on }, set }) => {
    const flip = (index: number) => set({ on: on.map((full, place) => (place === index ? !full : full)), moved: true });
    return (
      <div
        className="px-board px-frames"
        onKeyDown={(event) => {
          const index = event.key === "+" || event.key === "=" ? on.indexOf(false) : event.key === "-" ? on.lastIndexOf(true) : -1;
          if (index >= 0) flip(index);
        }}
      >
        {range(setup.frames).map((frame) => (
          <div key={frame} className="px-frame" role="group" aria-label={setup.frames > 1 ? `Ten frame ${frame + 1}` : "Ten frame"}>
            {range(10).map((box) => {
              const index = frame * 10 + box;
              return (
                <button key={box} type="button" aria-pressed={on[index]} aria-label={`Box ${index + 1}`} onClick={() => flip(index)}>
                  {on[index] ? <i className={index < setup.start ? "px-dot" : "px-dot px-dot-new"} /> : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Tens and ones blocks */

type Kind = "hundreds" | "tens" | "ones";
type Blocks = Record<Kind, number> & { moved: boolean };
const WORTH: Record<Kind, number> = { hundreds: 100, tens: 10, ones: 1 };
const ONE: Record<Kind, string> = { hundreds: "hundred", tens: "ten", ones: "one" };
const MOST: Record<Kind, number> = { hundreds: 9, tens: 19, ones: 29 };

function Block({ kind }: { kind: Kind }) {
  const cells = kind === "ones" ? [1, 1] : kind === "tens" ? [1, 10] : [10, 10];
  const size = 20;
  // Every cube is the same size, so ten ones really are as long as one ten.
  return (
    <svg viewBox={`0 0 ${cells[0] * size} ${cells[1] * size}`} style={{ width: `calc(var(--cell) * ${cells[0]})`, height: `calc(var(--cell) * ${cells[1]})` }} aria-hidden="true">
      {range(cells[0] * cells[1]).map((index) => (
        <rect key={index} x={(index % cells[0]) * size} y={Math.floor(index / cells[0]) * size} width={size} height={size} rx="1.5"
          fill={kind === "ones" ? ORANGE : kind === "tens" ? LIME : SUN} stroke={FOREST} strokeWidth="2" />
      ))}
    </svg>
  );
}

export const base_ten = element<Blocks>({
  start: (setup) => {
    const big = setup.pieces.includes("hundreds");
    return { hundreds: big ? Math.floor(setup.start / 100) : 0, tens: Math.floor((big ? setup.start % 100 : setup.start) / 10), ones: setup.start % 10, moved: false };
  },
  answer: (_, state) => (state.moved ? [String(state.hundreds * 100 + state.tens * 10 + state.ones)] : null),
  Board: ({ setup, state, set, tell }) => {
    const kinds: Kind[] = setup.pieces;
    const change = (by: Partial<Record<Kind, number>>) => {
      const next = { ...state, moved: true };
      for (const kind of kinds) next[kind] = state[kind] + (by[kind] ?? 0);
      if (kinds.every((kind) => next[kind] >= 0 && next[kind] <= MOST[kind])) set(next);
    };
    const trades = kinds.slice(1).flatMap((small, index) => {
      const large = kinds[index];
      return [
        { key: `make-${large}`, text: `10 ${small} → 1 ${ONE[large]}`, off: state[small] < 10 || state[large] >= MOST[large], act: () => change({ [small]: -10, [large]: 1 }) },
        { key: `break-${large}`, text: `1 ${ONE[large]} → 10 ${small}`, off: state[large] < 1 || state[small] + 10 > MOST[small], act: () => change({ [large]: -1, [small]: 10 }) },
      ];
    });
    return (
      <DragBoard
        tell={tell}
        className={`px-base-ten${kinds.includes("hundreds") ? " px-has-hundreds" : ""}`}
        onMove={({ piece, to }) => {
          const [where, kind] = piece.split(":") as [string, Kind];
          if (where === "new" && to === "mat") change({ [kind]: 1 });
          else if (where === "on" && to !== "mat") change({ [kind]: -1 });
          else return false;
        }}
      >
        <Place id="mat" label="on the mat" className="px-mat">
          {kinds.map((kind) => (
            <div key={kind} className={`px-mat-${kind}`} role="group" aria-label={`${kind} on the mat`}>
              {range(state[kind]).map((index) => (
                <Piece key={index} id={`on:${kind}:${index}`} label={`${ONE[kind]} on the mat. Tap to take it off`} className="px-block10 px-in" onTap={() => change({ [kind]: -1 })}>
                  <Block kind={kind} />
                </Piece>
              ))}
            </div>
          ))}
        </Place>
        <div className="px-tray px-block-tray">
          {kinds.map((kind) => (
            <Piece key={kind} id={`new:${kind}`} label={`Add a ${ONE[kind]}`} className="px-block10" onTap={() => change({ [kind]: 1 })}>
              <Block kind={kind} />
              <span>{WORTH[kind]}</span>
            </Piece>
          ))}
        </div>
        <div className="px-trades">
          {trades.map((trade) => (
            <button key={trade.key} type="button" className="px-small-button" disabled={trade.off} onClick={trade.act}>{trade.text}</button>
          ))}
        </div>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ Split into two groups */

/** 0 is the pile, 1 and 2 are the groups. */
type Split = { at: number[] };
export const split = element<Split>({
  start: (setup) => ({ at: range(setup.total).map(() => 0) }),
  answer: (_, { at }) => (at.every(Boolean) ? [at.filter((group) => group === 1).length, at.filter((group) => group === 2).length] : null),
  Board: ({ setup, state: { at }, set, tell }) => {
    const names = ["the pile", ...(setup.groups as string[])];
    const send = (id: number, group: number) => {
      set({ at: at.map((now, index) => (index === id ? group : now)) });
      tell(`${setup.thing}: ${names[group]}.`);
    };
    const things = (group: number) =>
      at.map((now, id) =>
        now === group ? (
          <Piece key={id} id={String(id)} label={`${setup.thing}, in ${names[group]}`} className={`px-thing${group ? " px-in" : ""}`} onTap={() => send(id, (group + 1) % 3)}>
            <Art thing={setup.art} />
          </Piece>
        ) : null,
      );
    return (
      <DragBoard
        tell={tell}
        className="px-split"
        onMove={({ piece, to }) => {
          const group = to?.startsWith("group:") ? Number(to.slice(6)) : 0;
          if (at[Number(piece)] === group) return false;
          send(Number(piece), group);
        }}
      >
        <Place id="tray" label="back in the pile" className="px-tray px-heap">{things(0)}</Place>
        <div className="px-plates">
          {[1, 2].map((group) => (
            <Place key={group} id={`group:${group}`} label={names[group]} className={`px-plate${/red/i.test(names[group]) ? " px-plate-red" : /blue/i.test(names[group]) ? " px-plate-blue" : ""}`}>
              <div>{things(group)}</div>
              <span className="px-place-name">{names[group]}</span>
            </Place>
          ))}
        </div>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ Share it out */

type Share = { each: number[]; moved: boolean };
export const share = element<Share>({
  start: (setup) => ({ each: range(setup.holders).map(() => 0), moved: false }),
  answer: (setup, { each, moved }) => {
    const out = each.reduce((sum, count) => sum + count, 0);
    return moved && out ? { each: setup.canAdd ? each.filter(Boolean) : each, left: setup.total - out } : null;
  },
  Board: ({ setup, state: { each }, set, tell }) => {
    const left = setup.total - each.reduce((sum, count) => sum + count, 0);
    const change = (index: number, by: number) => {
      if (by > 0 && !left) return;
      set({ each: each.map((count, place) => (place === index ? Math.max(0, count + by) : count)), moved: true });
    };
    return (
      <DragBoard
        tell={tell}
        className={`px-share px-share-${setup.holder}`}
        onMove={({ piece, to }) => {
          const from = piece.startsWith("at:") ? Number(piece.split(":")[1]) : null;
          const target = to?.startsWith("to:") ? Number(to.slice(3)) : null;
          if (from === target || (from === null && target === null)) return false;
          set({ each: each.map((count, place) => count - (place === from ? 1 : 0) + (place === target ? 1 : 0)), moved: true });
        }}
      >
        <Place id="tray" label="back in the pile" className="px-tray px-heap px-small-things">
          {range(left).map((index) => (
            <Piece key={index} id={`pile:${index}`} label={setup.thing} className="px-thing">
              <Art thing={setup.art} />
            </Piece>
          ))}
        </Place>
        <div className="px-plates">
          {each.map((count, index) => (
            <div key={index} className="px-holder">
              <Place id={`to:${index}`} label={`${setup.holder} ${index + 1}`} className="px-plate px-small-things">
                <button
                  type="button"
                  className="px-plate-tap"
                  aria-label={`Put one in ${setup.holder} ${index + 1}. It has ${count}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    change(index, 1);
                  }}
                />
                <div>
                  {range(count).map((place) => (
                    <Piece key={place} id={`at:${index}:${place}`} label={`${setup.thing} in ${setup.holder} ${index + 1}`} className="px-thing px-in" onTap={() => change(index, 1)}>
                      <Art thing={setup.art} />
                    </Piece>
                  ))}
                </div>
              </Place>
              <button type="button" className="px-small-button" disabled={!count} aria-label={`Take one out of ${setup.holder} ${index + 1}`} onClick={() => change(index, -1)}>−</button>
            </div>
          ))}
          {setup.canAdd ? (
            <button type="button" className="px-add-holder" disabled={each.length >= setup.total || each.length >= 24} onClick={() => set({ each: [...each, 0], moved: true })}>
              + {setup.holder}
            </button>
          ) : null}
        </div>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ Stretch a grid */

type Grid = { rows: number; across: number; moved: boolean };
const PICTURED = new Set(["car", "chair", "cupcake", "egg", "flower", "star"]);
export const array = element<Grid>({
  start: () => ({ rows: 1, across: 1, moved: false }),
  answer: (_, { rows, across, moved }) => (moved ? [rows, across] : null),
  Board: ({ setup, state: { rows, across }, set, tell }) => {
    const [mostRows, mostAcross] = [setup.mostRows as number, setup.mostAcross as number];
    const whole = Boolean(setup.showWhole);
    // A whole square cut unevenly has long, thin parts: the square stays square.
    const wide = whole ? 360 / mostAcross : 44;
    const high = whole ? 360 / mostRows : 44;
    const go = (r: number, a: number) => {
      const next = { rows: clamp(r, 1, mostRows), across: clamp(a, 1, mostAcross), moved: true };
      if (next.rows === rows && next.across === across) return;
      set(next);
      tell(`${next.rows} rows of ${next.across}.`);
    };
    const slide = useSlide(({ x, y }) => go(Math.round(y / high), Math.round(x / wide)));
    const pictured = PICTURED.has(setup.look);
    return (
      <div className="px-board px-array">
        <div className="px-array-row">
          <Stepper label="Rows" onMinus={() => go(rows - 1, across)} onPlus={() => go(rows + 1, across)} minusOff={rows <= 1} plusOff={rows >= mostRows}>rows</Stepper>
          <Stepper label="In each row" onMinus={() => go(rows, across - 1)} onPlus={() => go(rows, across + 1)} minusOff={across <= 1} plusOff={across >= mostAcross}>in each row</Stepper>
        </div>
        <svg className="px-svg px-slide" viewBox={`-6 -6 ${mostAcross * wide + 34} ${mostRows * high + 34}`} style={{ maxWidth: Math.min(560, mostAcross * wide + 80) }} {...slide}>
          {range(mostRows * mostAcross).map((index) => {
            const [r, a] = [Math.floor(index / mostAcross), index % mostAcross];
            const on = r < rows && a < across;
            return (
              <g key={index}>
                <rect x={a * wide} y={r * high} width={wide} height={high} fill={on ? (pictured ? CREAM : LIME) : whole ? "#fff" : "transparent"}
                  stroke={on || whole ? FOREST : SAND} strokeWidth={on || whole ? 2.4 : 2} strokeDasharray={on || whole ? undefined : "5 5"} />
                {on && pictured ? <image href={`/practice/art/${setup.look}.webp`} x={a * wide + 5} y={r * high + 5} width={wide - 10} height={high - 10} /> : null}
              </g>
            );
          })}
          <g
            {...sliderProps("Corner of the grid", rows * 100 + across, mostRows * 100 + mostAcross, `${rows} rows of ${across}`, () => undefined)}
            onKeyDown={(event) => {
              const by = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[event.key];
              if (!by) return;
              event.preventDefault();
              go(rows + by[0], across + by[1]);
            }}
          >
            <circle cx={across * wide} cy={rows * high} r="22" fill="transparent" />
            <circle className="px-knob" cx={across * wide} cy={rows * high} r="12" fill={ORANGE} stroke={FOREST} strokeWidth="3" />
          </g>
        </svg>
        <p className="px-says">{rows} {rows === 1 ? "row" : "rows"} of {across}</p>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Build with cubes */

type Box = { long: number; wide: number; tall: number; moved: boolean };
export const cube_box = element<Box>({
  start: () => ({ long: 1, wide: 1, tall: 1, moved: false }),
  answer: (_, { long, wide, tall, moved }) => (moved ? [long, wide, tall] : null),
  Board: ({ setup, state, set, tell }) => {
    const { long, wide, tall } = state;
    const most = { long: setup.mostLong as number, wide: setup.mostWide as number, tall: setup.mostTall as number };
    const S = 40;
    const K = 18;   // how far one cube deep goes right and up
    const go = (key: "long" | "wide" | "tall", to: number) => {
      const next = clamp(to, 1, most[key]);
      if (next === state[key]) return;
      set({ ...state, [key]: next, moved: true });
      tell(`${key === "long" ? next : long} long, ${key === "wide" ? next : wide} wide, ${key === "tall" ? next : tall} tall.`);
    };
    const X = 12;
    const Y = most.tall * S + most.wide * K + 14;
    const longSlide = useSlide(({ x }) => go("long", Math.round((x - X) / S)));
    const tallSlide = useSlide(({ y }) => go("tall", Math.round((Y - y) / S)));
    const wideSlide = useSlide(({ x }) => go("wide", Math.round((x - X - long * S) / K)));
    const cubes = [];
    // Back to front, bottom to top, so the near cubes cover the far ones.
    for (let w = wide - 1; w >= 0; w--)
      for (let t = 0; t < tall; t++)
        for (let l = 0; l < long; l++) {
          if (w > 0 && l < long - 1 && t < tall - 1) continue;   // hidden inside
          const x = X + l * S + w * K;
          const y = Y - (t + 1) * S - w * K;
          cubes.push(
            <g key={`${w}-${t}-${l}`} stroke={FOREST} strokeWidth="2" strokeLinejoin="round">
              <path d={`M${x} ${y}l${K} ${-K}h${S}l${-K} ${K}z`} fill="#d5e59a" />
              <path d={`M${x + S} ${y}l${K} ${-K}v${S}l${-K} ${K}z`} fill="#94ac45" />
              <rect x={x} y={y} width={S} height={S} fill={LIME} />
            </g>,
          );
        }
    const knob = (x: number, y: number) => (
      <>
        <circle cx={x} cy={y} r="22" fill="transparent" />
        <circle className="px-knob" cx={x} cy={y} r="11" fill={ORANGE} stroke={FOREST} strokeWidth="3" />
      </>
    );
    return (
      <div className="px-board px-cubes">
        <svg className="px-svg" viewBox={`0 0 ${X * 2 + most.long * S + most.wide * K + 20} ${Y + 16}`} style={{ maxWidth: 520 }} role="img" aria-label={`A block ${long} long, ${wide} wide and ${tall} tall`}>
          {cubes}
          <g className="px-slide" {...longSlide}>{knob(X + long * S, Y - (tall * S) / 2)}</g>
          <g className="px-slide" {...tallSlide}>{knob(X + (long * S) / 2, Y - tall * S)}</g>
          <g className="px-slide" {...wideSlide}>{knob(X + long * S + wide * K, Y - tall * S - wide * K)}</g>
        </svg>
        <div className="px-array-row">
          {(["long", "wide", "tall"] as const).map((key) => (
            <Stepper key={key} label={key} onMinus={() => go(key, state[key] - 1)} onPlus={() => go(key, state[key] + 1)} minusOff={state[key] <= 1} plusOff={state[key] >= most[key]}>
              {state[key]} {key}
            </Stepper>
          ))}
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Number chart */

type Chart = { on: number[] };
export const hundred_chart = element<Chart>({
  start: () => ({ on: [] }),
  answer: (_, { on }) => (on.length ? on : null),
  Board: ({ setup, state: { on }, set }) => {
    const given = new Set<number>(setup.colored);
    const numbers = range(setup.last - setup.first + 1).map((index) => setup.first + index);
    return (
      <div
        className="px-board px-chart"
        role="group"
        aria-label="Number chart"
        onKeyDown={(event) => {
          const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 10, ArrowUp: -10 }[event.key];
          const here = Number((event.target as HTMLElement).dataset.number);
          if (!by || Number.isNaN(here)) return;
          event.preventDefault();
          event.currentTarget.querySelector<HTMLElement>(`[data-number="${here + by}"]`)?.focus();
        }}
      >
        {numbers.map((number) => {
          const picked = on.includes(number);
          return (
            <button
              key={number}
              type="button"
              data-number={number}
              className={given.has(number) ? "px-given" : picked ? "px-on" : undefined}
              aria-pressed={picked || given.has(number)}
              onClick={() => {
                if (!given.has(number)) set({ on: picked ? on.filter((other) => other !== number) : [...on, number] });
              }}
            >
              {number}
            </button>
          );
        })}
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Sticks and balls */

type Sticks = { sticks: number; balls: number; closed: boolean };
/** The corners of the shape: a closed one is even all round, an open one is the same shape with its last side missing. */
function corners(count: number, closed: boolean) {
  const sides = Math.max(3, closed ? count : count + 1);
  const turn = -Math.PI / 2 - Math.PI / sides;
  return range(closed ? count : count + 1).map((index) => {
    const angle = turn + (index * 2 * Math.PI) / sides;
    return { x: 180 + 104 * Math.cos(angle), y: 126 + 104 * Math.sin(angle) };
  });
}
export const sticks = element<Sticks>({
  start: () => ({ sticks: 0, balls: 0, closed: false }),
  answer: (setup, { sticks: count, balls, closed }) => (count ? { sides: count, closed, ...(setup.balls ? { corners: balls } : {}) } : null),
  Board: ({ setup, state, set, tell }) => {
    const { sticks: count, balls, closed } = state;
    const spots = corners(count, closed);
    const stickChange = (by: number) => {
      const next = clamp(count + by, 0, setup.sticks);
      set({ sticks: next, balls: Math.min(balls, next + 1), closed: false });
      tell(`${next} sticks.`);
    };
    const ballChange = (by: number) => {
      const next = clamp(balls + by, 0, Math.min(setup.balls, spots.length || 1));
      set({ ...state, balls: next });
      tell(`${next} balls.`);
    };
    const add = (kind: string) => {
      if (kind === "stick" && count < setup.sticks) stickChange(1);
      else if (kind === "ball" && balls < setup.balls && balls < (closed ? count : count + 1)) ballChange(1);
      else return false;
    };
    return (
      <DragBoard tell={tell} className="px-sticks" onMove={({ piece, to }) => (to === "table" ? add(piece) : false)}>
        <Place id="table" label="on the table" className="px-table-top">
          <svg className="px-svg" viewBox="0 0 360 252" role="img" aria-label={`${count} sticks${setup.balls ? ` and ${balls} balls` : ""}${closed ? ", all joined up" : count ? ", with a gap" : ""}`}>
            {range(count).map((index) => {
              const [a, b] = [spots[index], spots[(index + 1) % spots.length]];
              return <line key={index} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={ORANGE} strokeWidth="14" strokeLinecap="round" />;
            })}
            {range(balls).map((index) => {
              const spot = spots[index] ?? { x: 180, y: 126 };
              return <circle key={index} cx={spot.x} cy={spot.y} r="16" fill={LIME} stroke={FOREST} strokeWidth="3" />;
            })}
          </svg>
        </Place>
        <div className="px-tray">
          <Piece id="stick" label="Add a stick" className="px-stick" onTap={() => void add("stick")}><i /></Piece>
          {setup.balls ? <Piece id="ball" label="Add a ball" className="px-ball" onTap={() => void add("ball")}><i /></Piece> : null}
          <button type="button" className="px-small-button" disabled={count < 3 || closed} onClick={() => { set({ ...state, balls: Math.min(balls, count), closed: true }); tell("The ends are joined."); }}>
            Join the ends
          </button>
          <button type="button" className="px-small-button" disabled={!count} onClick={() => stickChange(-1)}>Take a stick off</button>
          {setup.balls ? <button type="button" className="px-small-button" disabled={!balls} onClick={() => ballChange(-1)}>Take a ball off</button> : null}
        </div>
      </DragBoard>
    );
  },
});
