"use client";

import type { CardData } from "@/lib/practice-types";
import { DragBoard, Piece, Place, sliderProps, Stepper, usePicked, useSlide } from "../drag";
import { plainText } from "../math";
import { add, frac, labelled, plain, steps, times, written } from "../number";
import { CardFace, cardLabel, clamp, element, FOREST, LIME, Mark, ORANGE, range, SAND, SUN, useNarrow } from "./shared";

/** Anything that slides keeps which mark it is on, and whether it has been moved at all. */
type Slid = { at: number; moved: boolean };

function line(setup: { from: string; to: string; step: string }) {
  const [from, to, step] = [frac(setup.from), frac(setup.to), frac(setup.step)];
  const count = steps(from, to, step);
  return { count, value: (index: number) => add(from, times(step, index)), index: (value: string) => steps(from, frac(value), step) };
}
/** Where a handle is, in words that don't give the number away unless it is printed there. */
const place = (index: number, count: number, printed: string | null) => (printed ? plainText(printed) : `mark ${index} of ${count}`);

/* ------------------------------------------------------------------ Slide on a number line */

export const number_line = element<Slid>({
  start: (setup) => ({ at: line(setup).index(setup.start), moved: false }),
  answer: (setup, { at, moved }) => (moved ? [plain(line(setup).value(at))] : null),
  Board: ({ setup, state: { at }, set, tell }) => {
    const { count, value, index } = line(setup);
    const up = Boolean(setup.upright);
    const printed = (mark: number) => (labelled(mark, count, value(mark), setup.labels) ? written(value(mark), setup.show) : null);
    const go = (to: number) => {
      const next = clamp(to, 0, count);
      if (next === at) return;
      set({ at: next, moved: true });
      tell(place(next, count, printed(next)));
    };
    const narrow = useNarrow();
    const W = narrow ? 420 : 720;
    const X = narrow ? 24 : 34;
    const spot = (mark: number) => (up ? 366 - (mark / count) * 330 : X + (mark / count) * (W - X * 2));
    const slide = useSlide(({ x, y }) => go(Math.round((up ? (366 - y) / 330 : (x - X) / (W - X * 2)) * count)));
    const started = index(setup.start);
    const hop = setup.hop === null ? 0 : steps(frac(0), frac(setup.hop), frac(setup.step));
    const big = hop > 1 ? hop : 0;
    const slider = sliderProps(up ? "The thermometer" : hop ? "The frog" : "The dot", at, count, place(at, count, printed(at)), go);
    // Too many marks to print them all on a phone: every other one, or every fifth.
    const crowd = setup.labels !== "all" ? 1 : narrow ? (count > 20 ? 5 : count > 10 ? 2 : 1) : count > 20 ? 5 : 1;

    const drawing = up ? (
      <svg className="px-svg px-slide px-upright" viewBox="0 0 230 430" {...slide}>
        <rect x="96" y="14" width="40" height="366" rx="20" fill="#fff" stroke={FOREST} strokeWidth="4" />
        <circle cx="116" cy="394" r="30" fill={ORANGE} stroke={FOREST} strokeWidth="4" />
        <rect x="107" y={spot(at)} width="18" height={394 - spot(at)} fill={ORANGE} />
        {range(count + 1).map((mark) => {
          const words = printed(mark);
          return (
            <g key={mark}>
              <line x1="136" x2={words ? 158 : 148} y1={spot(mark)} y2={spot(mark)} stroke={FOREST} strokeWidth={words ? 3 : 1.6} />
              {words ? <Mark x={166} y={spot(mark) + 7} text={words} anchor="start" /> : null}
            </g>
          );
        })}
        <g {...slider}>
          <circle cx="116" cy={spot(at)} r="26" fill="transparent" />
          <circle className="px-knob" cx="116" cy={spot(at)} r="15" fill={SUN} stroke={FOREST} strokeWidth="4" />
        </g>
      </svg>
    ) : (
      <svg className="px-svg px-slide" viewBox={`0 0 ${W} 190`} {...slide}>
        <line x1={X - 18} x2={W - X + 18} y1="126" y2="126" stroke={FOREST} strokeWidth="4" strokeLinecap="round" />
        {range(count + 1).map((mark) => {
          const words = mark % crowd === 0 || mark === count ? printed(mark) : null;
          return (
            <g key={mark}>
              <line x1={spot(mark)} x2={spot(mark)} y1={words ? 112 : 117} y2={words ? 140 : 135} stroke={FOREST} strokeWidth={words ? 3.4 : 2} strokeLinecap="round" />
              {words ? <Mark x={spot(mark)} y={164} text={words} size={count > 14 && setup.labels === "all" ? (narrow ? 18 : 17) : 21} /> : null}
            </g>
          );
        })}
        {hop && at !== started
          ? range(Math.ceil(Math.abs(at - started) / hop)).map((leap) => {
              const way = Math.sign(at - started);
              const a = spot(started + way * leap * hop);
              const b = spot(way > 0 ? Math.min(at, started + (leap + 1) * hop) : Math.max(at, started - (leap + 1) * hop));
              return <path key={leap} d={`M${a} 114Q${(a + b) / 2} ${114 - Math.min(52, 18 + Math.abs(b - a) * 0.6)} ${b} 114`} fill="none" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" />;
            })
          : null}
        <g {...slider} className="px-rider" style={{ transform: `translateX(${spot(at)}px)` }}>
          <circle cx="0" cy="104" r="34" fill="transparent" />
          {hop ? <image href="/practice/art/frog.webp" x="-27" y="58" width="54" height="54" /> : <circle className="px-knob" cx="0" cy="126" r="15" fill={ORANGE} stroke={FOREST} strokeWidth="4" />}
        </g>
      </svg>
    );
    return (
      <div className="px-board px-line-board">
        {drawing}
        <div className="px-array-row">
          {big ? <Stepper label={`Hop ${plainText(written(frac(setup.hop)))}`} onMinus={() => go(at - big)} onPlus={() => go(at + big)} minusOff={at <= 0} plusOff={at >= count}>big hop</Stepper> : null}
          <Stepper label={hop ? "Hop" : "Move"} onMinus={() => go(at - 1)} onPlus={() => go(at + 1)} minusOff={at <= 0} plusOff={at >= count}>{big ? "small hop" : null}</Stepper>
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Cards on a number line */

type Clipped = { at: Record<string, number> };
export const cards_on_line = element<Clipped>({
  start: () => ({ at: {} }),
  answer: (setup, { at }) => {
    const { value } = line(setup);
    return setup.cards.every((card: CardData) => at[card.id] !== undefined)
      ? Object.fromEntries(setup.cards.map((card: CardData) => [card.id, plain(value(at[card.id]))]))
      : null;
  },
  Board: ({ setup, state: { at }, set, tell, say }) => {
    const cards: CardData[] = setup.cards;
    const { count, value } = line(setup);
    const printed = (mark: number) => (labelled(mark, count, value(mark), setup.labels) ? written(value(mark)) : null);
    const put = (id: string, mark: number | null) => {
      const next = { ...at };
      if (mark === null) delete next[id];
      else next[id] = clamp(mark, 0, count);
      set({ at: next });
    };
    // Cards on marks that are close together hang at different heights.
    const hung = cards.filter((card) => at[card.id] !== undefined).sort((a, b) => at[a.id] - at[b.id]);
    const height = new Map<string, number>();
    const last: number[] = [];
    for (const card of hung) {
      const left = at[card.id] / count;
      let level = 0;
      while (last[level] !== undefined && left - last[level] < 0.13) level++;
      last[level] = left;
      height.set(card.id, level);
    }
    const levels = Math.max(1, last.length);
    return (
      <DragBoard
        tell={tell}
        onPick={say}
        className="px-clothesline"
        onMove={({ piece, to }) => {
          if (to?.startsWith("mark:")) put(piece, Number(to.slice(5)));
          else if (at[piece] !== undefined) put(piece, null);
          else return false;
        }}
      >
        <div className="px-rope" style={{ paddingTop: levels * 74 + 10 }}>
          <div className="px-rope-line">
            <Ticks count={count} printed={printed} />
            {hung.map((card) => (
              <div key={card.id} className="px-clip" style={{ left: `${(at[card.id] / count) * 100}%`, bottom: 14 + height.get(card.id)! * 74 }}>
                <i style={{ height: 16 + height.get(card.id)! * 74 }} />
                <Piece
                  id={card.id}
                  label={`${cardLabel(card)}, at ${place(at[card.id], count, printed(at[card.id]))}`}
                  className="px-card px-in"
                  onKey={(event) => {
                    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
                    if (!by) return;
                    event.preventDefault();
                    const next = clamp(at[card.id] + by, 0, count);
                    put(card.id, next);
                    tell(place(next, count, printed(next)));
                  }}
                >
                  <CardFace card={card} />
                </Piece>
              </div>
            ))}
          </div>
        </div>
        <Place id="tray" label="back with the other cards" className="px-tray">
          {cards.filter((card) => at[card.id] === undefined).map((card) => (
            <Piece key={card.id} id={card.id} label={cardLabel(card)} className="px-card">
              <CardFace card={card} />
            </Piece>
          ))}
        </Place>
      </DragBoard>
    );
  },
});

/** The marks of the clothesline. They only take the keyboard's focus while a card is picked up. */
function Ticks({ count, printed }: { count: number; printed: (mark: number) => string | null }) {
  const picked = usePicked();
  return range(count + 1).map((mark) => {
    const words = printed(mark);
    return (
      <Place
        key={mark}
        id={`mark:${mark}`}
        label={place(mark, count, words)}
        button
        className={`px-tick${words ? " px-tick-big" : ""}${picked ? "" : " px-tick-quiet"}`}
        style={{ left: `${(mark / count) * 100}%`, width: `${Math.max(3.4, 100 / count)}%` }}
      >
        <i />
        {words ? <span><MathWords text={words} /></span> : null}
      </Place>
    );
  });
}
function MathWords({ text }: { text: string }) {
  return <CardFace card={{ id: "", text }} />;
}

/* ------------------------------------------------------------------ Turn the clock */

type Time = { minutes: number; moved: boolean };
const HALF_DAY = 720;
export const clock = element<Time>({
  start: (setup) => {
    const [hours, minutes] = String(setup.start).split(":").map(Number);
    return { minutes: (hours % 12) * 60 + minutes, moved: false };
  },
  answer: (_, { minutes, moved }) => (moved ? `${Math.floor(minutes / 60) || 12}:${String(minutes % 60).padStart(2, "0")}` : null),
  Board: ({ setup, state: { minutes }, set, tell }) => {
    const step: number = setup.minuteStep;
    const go = (to: number) => {
      const next = ((to % HALF_DAY) + HALF_DAY) % HALF_DAY;
      if (next === minutes) return;
      set({ minutes: next, moved: true });
      tell(`Hour hand ${next % 60 ? "after" : "at"} ${Math.floor(next / 60) || 12}, minute hand at mark ${next % 60}.`);
    };
    const turn = (x: number, y: number) => ((Math.atan2(x - 150, 150 - y) * 180) / Math.PI + 360) % 360;
    const minuteSlide = useSlide(({ x, y }) => {
      const now = minutes % 60;
      const next = (Math.round(((turn(x, y) / 6) % 60) / step) * step) % 60;
      // Past the 12 the hour hand moves on, or back.
      const over = now - next > 30 ? 60 : next - now > 30 ? -60 : 0;
      go(minutes - now + next + over);
    });
    const hourSlide = useSlide(({ x, y }) => go((Math.round((turn(x, y) - (minutes % 60) / 2) / 30) % 12) * 60 + (minutes % 60)));
    const hand = (degrees: number, length: number) => ({ x: 150 + length * Math.sin((degrees * Math.PI) / 180), y: 150 - length * Math.cos((degrees * Math.PI) / 180) });
    const long = hand((minutes % 60) * 6, 98);
    const short = hand(minutes / 2, 62);
    return (
      <div className="px-board px-clock">
        <svg className="px-svg" viewBox="0 0 300 300" role="img" aria-label="A clock">
          <circle cx="150" cy="150" r="140" fill="#fff" stroke={FOREST} strokeWidth="8" />
          {range(60).map((mark) => {
            const [a, b] = [hand(mark * 6, 133), hand(mark * 6, mark % 5 ? 127 : 122)];
            return <line key={mark} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={FOREST} strokeWidth={mark % 5 ? 1.6 : 4} strokeLinecap="round" />;
          })}
          {range(12).map((hour) => {
            const at = hand((hour + 1) * 30, 104);
            return <text key={hour} x={at.x} y={at.y + 9} fontSize="25" textAnchor="middle" className="px-svg-text">{hour + 1}</text>;
          })}
          <g className="px-slide" {...minuteSlide} {...sliderProps("Minute hand", (minutes % 60) / step, 59 / step, `at mark ${minutes % 60}`, (to) => go(minutes - (minutes % 60) + to * step))}>
            <line x1="150" y1="150" x2={long.x} y2={long.y} stroke="transparent" strokeWidth="34" strokeLinecap="round" />
            <line className="px-knob" x1="150" y1="150" x2={long.x} y2={long.y} stroke={ORANGE} strokeWidth="9" strokeLinecap="round" />
          </g>
          <g className="px-slide" {...hourSlide} {...sliderProps("Hour hand", Math.floor(minutes / 60), 11, `${minutes % 60 ? "after" : "at"} ${Math.floor(minutes / 60) || 12}`, (to) => go(to * 60 + (minutes % 60)))}>
            <line x1="150" y1="150" x2={short.x} y2={short.y} stroke="transparent" strokeWidth="34" strokeLinecap="round" />
            <line className="px-knob" x1="150" y1="150" x2={short.x} y2={short.y} stroke={FOREST} strokeWidth="12" strokeLinecap="round" />
          </g>
          <circle cx="150" cy="150" r="9" fill={FOREST} />
        </svg>
        <div className="px-array-row">
          <Stepper label="Hours" onMinus={() => go(minutes - 60)} onPlus={() => go(minutes + 60)}>hours</Stepper>
          <Stepper label="Minutes" onMinus={() => go(minutes - step)} onPlus={() => go(minutes + step)}>minutes</Stepper>
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Measure and cut */

export const ruler = element<Slid>({
  start: () => ({ at: 0, moved: false }),
  answer: (setup, { at, moved }) => (moved ? [plain(times(frac(setup.step), at))] : null),
  Board: ({ setup, state: { at }, set, tell }) => {
    const step = frac(setup.step);
    const to = frac(setup.to);
    const cubes = setup.unit === "cubes";
    const offset = steps(frac(0), frac(setup.start), step);
    const most = steps(frac(0), to, step) - offset;
    const each = step.d === 1 ? 1 : step.d;           // marks in one whole
    const narrow = useNarrow();
    const W = narrow ? 440 : 700;
    const X = narrow ? 18 : 24;
    const wide = (W - X * 2) / (to.n / to.d);
    const spot = (mark: number) => X + (mark * wide) / each;
    const go = (next: number) => {
      const at_ = clamp(next, 0, most);
      if (at_ === at) return;
      set({ at: at_, moved: true });
      tell(cubes ? `${at_} ${at_ === 1 ? "cube" : "cubes"}.` : `The end is at mark ${at_ + offset}.`);
    };
    const slide = useSlide(({ x }) => go(Math.round(((x - X) / wide) * each) - offset));
    const [left, right] = [spot(offset), spot(offset + at)];
    return (
      <div className="px-board px-ruler">
        <svg className="px-svg px-slide" viewBox={`0 0 ${W} ${cubes ? 110 : 190}`} {...slide}>
          {cubes ? (
            <>
              <line x1={X} x2={W - X} y1="92" y2="92" stroke={SAND} strokeWidth="6" strokeLinecap="round" />
              {range(at).map((cube) => (
                <rect key={cube} x={spot(cube) + 1} y={86 - wide} width={wide - 2} height={wide - 2} rx="6" fill={cube % 2 ? LIME : ORANGE} stroke={FOREST} strokeWidth="3" />
              ))}
            </>
          ) : (
            <>
              <rect x={X - 14} y="96" width={W - X * 2 + 28} height="84" rx="8" fill={SUN} stroke={FOREST} strokeWidth="3" />
              {range(steps(frac(0), to, step) + 1).map((mark) => {
                const whole = mark % each === 0;
                return (
                  <g key={mark}>
                    <line x1={spot(mark)} x2={spot(mark)} y1="97" y2={whole ? 126 : mark % (each / 2) === 0 ? 116 : 110} stroke={FOREST} strokeWidth={whole ? 3 : 2} />
                    {whole ? <text x={spot(mark)} y="150" opacity={narrow && to.n > 12 && (mark / each) % 2 ? 0 : 1} fontSize={to.n > 12 ? 16 : narrow ? 20 : 22} textAnchor="middle" className="px-svg-text">{mark / each}</text> : null}
                  </g>
                );
              })}
              <text x={W / 2} y="173" fontSize="16" textAnchor="middle" className="px-svg-text">{setup.unit}</text>
              <rect x={left} y="40" width={Math.max(3, right - left)} height="44" rx="5" fill={ORANGE} stroke={FOREST} strokeWidth="3" />
              <line x1={right} x2={right} y1="40" y2="97" stroke={FOREST} strokeWidth="2" strokeDasharray="4 5" />
            </>
          )}
          <g {...sliderProps(cubes ? "The cube train" : "The end of the ribbon", at, most, cubes ? `${at} ${at === 1 ? "cube" : "cubes"}` : `mark ${at + offset}`, go)}>
            <circle cx={right} cy={cubes ? 86 - wide / 2 : 62} r="30" fill="transparent" />
            <circle className="px-knob" cx={right} cy={cubes ? 86 - wide / 2 : 62} r="13" fill="#fff" stroke={FOREST} strokeWidth="4" />
          </g>
        </svg>
        <div className="px-array-row">
          <Stepper label={cubes ? "Cubes" : "Length"} onMinus={() => go(at - 1)} onPlus={() => go(at + 1)} minusOff={at <= 0} plusOff={at >= most} />
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Open the arms */

export const angle = element<Slid>({
  start: (setup) => ({ at: setup.start / setup.step, moved: false }),
  answer: (setup, { at, moved }) => (moved ? [String(at * setup.step)] : null),
  Board: ({ setup, state: { at }, set, tell }) => {
    const step: number = setup.step;
    const most = 180 / step;
    const go = (to: number) => {
      const next = clamp(to, 0, most);
      if (next === at) return;
      set({ at: next, moved: true });
      tell(next > at ? "Open wider." : "Close a little.");
    };
    const slide = useSlide(({ x, y }) => {
      const degrees = (Math.atan2(216 - y, x - 220) * 180) / Math.PI;
      go(Math.round((degrees < -90 ? 180 : Math.max(0, degrees)) / step));
    });
    const point = (degrees: number, length: number) => ({ x: 220 + length * Math.cos((degrees * Math.PI) / 180), y: 216 - length * Math.sin((degrees * Math.PI) / 180) });
    const degrees = at * step;
    const end = point(degrees, 180);
    const [a, b] = [point(0, 66), point(degrees, 66)];
    return (
      <div className="px-board px-angle">
        <svg className="px-svg px-slide" viewBox="0 0 440 244" {...slide}>
          {setup.protractor ? (
            <g>
              <path d="M56 216a164 164 0 0 1 328 0z" fill="#fff" stroke={FOREST} strokeWidth="3" />
              {range(37).map((mark) => {
                const [p, q] = [point(mark * 5, 164), point(mark * 5, mark % 2 ? 156 : 148)];
                return <line key={mark} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={FOREST} strokeWidth={mark % 2 ? 1.4 : 2.4} />;
              })}
              {range(19).map((mark) => {
                const spot = point(mark * 10, 133);
                return <text key={mark} x={spot.x} y={spot.y + 5} fontSize="13" textAnchor="middle" className="px-svg-text">{mark * 10}</text>;
              })}
            </g>
          ) : null}
          {degrees ? <path d={`M220 216L${a.x} ${a.y}A66 66 0 0 0 ${b.x} ${b.y}Z`} fill={SUN} fillOpacity="0.8" /> : null}
          <line x1="220" y1="216" x2="400" y2="216" stroke={FOREST} strokeWidth="13" strokeLinecap="round" />
          <g {...sliderProps("The arm that opens", at, most, setup.protractor ? `${degrees} degrees` : `${at} steps open`, go)}>
            <line x1="220" y1="216" x2={end.x} y2={end.y} stroke="transparent" strokeWidth="40" strokeLinecap="round" />
            <line className="px-knob" x1="220" y1="216" x2={end.x} y2={end.y} stroke={ORANGE} strokeWidth="13" strokeLinecap="round" />
            <circle cx={end.x} cy={end.y} r="13" fill="#fff" stroke={FOREST} strokeWidth="4" />
          </g>
          <circle cx="220" cy="216" r="11" fill={FOREST} />
        </svg>
        <div className="px-array-row">
          <Stepper label="Arms" onMinus={() => go(at - 1)} onPlus={() => go(at + 1)} minusOff={at <= 0} plusOff={at >= most}>open</Stepper>
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Fold line */

const regular = (sides: number, r = 92, turn = -90) =>
  `M${range(sides).map((side) => {
    const at = ((turn + (side * 360) / sides) * Math.PI) / 180;
    return `${(150 + r * Math.cos(at)).toFixed(2)} ${(150 + r * Math.sin(at)).toFixed(2)}`;
  }).join("L")}Z`;
/** Letters are drawn as thick lines so that their two halves really match. */
const LETTERS: Record<string, string> = {
  A: "M88 224 150 76 212 224M112 172H188", C: "M206 100A72 72 0 1 0 206 200", D: "M96 80V220H140A70 70 0 0 0 140 80Z",
  E: "M206 80H98V220H206M98 150H188", H: "M96 78V222M204 78V222M96 150H204", M: "M82 222V80L150 176 218 80V222",
  T: "M84 82H216M150 82V222", W: "M66 80 108 220 150 124 192 220 234 80",
};
const SHAPES: Record<string, string> = {
  square: "M75 75H225V225H75Z", rectangle: "M50 96H250V204H50Z", rhombus: "M150 58 238 150 150 242 62 150Z",
  "equilateral triangle": regular(3, 98), "isosceles triangle": "M150 52 206 236H94Z", "regular pentagon": regular(5), hexagon: regular(6, 92, 0),
  arrow: "M46 122H164V80L254 150 164 220V178H46Z",
  heart: "M150 244C40 172 40 74 98 70 126 68 144 88 150 108 156 88 174 68 202 70 260 74 260 172 150 244Z",
  butterfly: "M150 132C118 60 48 62 50 112 52 146 82 154 104 156 76 166 70 224 104 226 132 226 146 196 150 178 154 196 168 226 196 226 230 224 224 166 196 156 218 154 248 146 250 112 252 62 182 60 150 132Z",
};
function Paper({ shape, ghost }: { shape: string; ghost?: boolean }) {
  const letter = /^letter (\w)$/.exec(shape)?.[1];
  const look = ghost ? { fill: SUN, fillOpacity: 0.55 } : { fill: ORANGE };
  if (letter)
    return (
      <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={ghost ? 0.55 : 1}>
        <path d={LETTERS[letter]} stroke={FOREST} strokeWidth="36" />
        <path d={LETTERS[letter]} stroke={ghost ? SUN : ORANGE} strokeWidth="29" />
      </g>
    );
  return <path d={SHAPES[shape] ?? SHAPES.square} {...look} stroke={FOREST} strokeWidth="4" strokeLinejoin="round" strokeDasharray={ghost ? "7 6" : undefined} />;
}

export const fold_line = element<Slid>({
  start: (setup) => ({ at: Math.round(setup.start / setup.step), moved: false }),
  answer: (setup, { at, moved }) => (moved ? (at * setup.step) % 180 : null),
  Board: ({ setup, state: { at }, set, tell }) => {
    const step: number = setup.step;
    const count = 180 / step;
    const go = (to: number) => {
      const next = ((to % count) + count) % count;
      if (next === at) return;
      set({ at: next, moved: true });
      tell(`The line is turned ${next * step} degrees from flat.`);
    };
    const slide = useSlide(({ x, y }) => go(Math.round(((Math.atan2(150 - y, x - 150) * 180) / Math.PI + 360) / step)));
    const degrees = at * step;
    const middle = 150;
    const turn = (degrees * Math.PI) / 180;
    const [dx, dy] = [Math.cos(turn) * 146, -Math.sin(turn) * 146];
    // A mirror across the line: turn it flat, flip it, turn it back.
    const mirror = `rotate(${-degrees} 150 ${middle}) translate(0 ${2 * middle}) scale(1 -1) rotate(${degrees} 150 ${middle})`;
    return (
      <div className="px-board px-fold">
        <svg className="px-svg px-slide" viewBox="-14 -14 328 328" {...slide}>
          <Paper shape={setup.shape} />
          <g transform={mirror}><Paper shape={setup.shape} ghost /></g>
          <g {...sliderProps("The fold line", at, count - 1, `${degrees} degrees from flat`, go)}>
            <line x1={150 - dx} y1={middle - dy} x2={150 + dx} y2={middle + dy} stroke="transparent" strokeWidth="36" />
            <line className="px-knob" x1={150 - dx} y1={middle - dy} x2={150 + dx} y2={middle + dy} stroke={FOREST} strokeWidth="5" strokeDasharray="13 10" strokeLinecap="round" />
            <circle cx={150 + dx} cy={middle + dy} r="13" fill={LIME} stroke={FOREST} strokeWidth="4" />
          </g>
        </svg>
        <div className="px-array-row">
          <Stepper label="Turn the line" onMinus={() => go(at - 1)} onPlus={() => go(at + 1)}>turn</Stepper>
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Coin tray */

type Coins = { on: string[]; moved: boolean };
type Coin = { name: string; cents: number };
const COIN_SIZE: Record<string, number> = { penny: 54, nickel: 60, dime: 50, quarter: 70 };
function Money({ coin }: { coin: Coin }) {
  if (!(coin.name in COIN_SIZE)) return <span className="px-bill">{coin.name.replace(" bill", "")}</span>;
  return <span className={`px-coin${coin.name === "penny" ? " px-penny" : ""}`} style={{ width: COIN_SIZE[coin.name], height: COIN_SIZE[coin.name] }}>{coin.cents}¢</span>;
}
export const coins = element<Coins>({
  start: () => ({ on: [], moved: false }),
  answer: (setup, { on }) => (on.length ? [String(on.reduce((sum, name) => sum + (setup.coins as Coin[]).find((coin) => coin.name === name)!.cents, 0))] : null),
  Board: ({ setup, state: { on }, set, tell }) => {
    const kinds: Coin[] = setup.coins;
    const add_ = (name: string) => {
      if (on.length < setup.most) set({ on: [...on, name], moved: true });
    };
    const drop = (index: number) => set({ on: on.filter((_, place) => place !== index), moved: true });
    return (
      <DragBoard
        tell={tell}
        className="px-coins"
        onMove={({ piece, to }) => {
          if (piece.startsWith("on:")) {
            if (to === "tray") return false;
            drop(Number(piece.slice(3)));
          } else if (to === "tray") add_(piece.slice(4));
          else return false;
        }}
      >
        <Place id="tray" label="on the tray" className="px-coin-tray">
          {on.map((name, index) => (
            <Piece key={index} id={`on:${index}`} label={`${name} on the tray. Tap to take it off`} className="px-money px-in" onTap={() => drop(index)}>
              <Money coin={kinds.find((coin) => coin.name === name)!} />
            </Piece>
          ))}
        </Place>
        <div className="px-tray">
          {kinds.map((coin) => (
            <Piece key={coin.name} id={`new:${coin.name}`} label={`Add a ${coin.name}`} className="px-money" onTap={() => add_(coin.name)}>
              <Money coin={coin} />
              <small>{coin.name}</small>
            </Piece>
          ))}
        </div>
      </DragBoard>
    );
  },
});
