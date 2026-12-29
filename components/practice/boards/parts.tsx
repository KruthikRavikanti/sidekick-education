"use client";

import { DragBoard, Piece, Place, sliderProps, Stepper, useSlide } from "../drag";
import { add, frac, plain, steps, times, written } from "../number";
import { plainText } from "../math";
import { clamp, element, FOREST, LIME, Mark, ORANGE, range, SAND, SUN, useNarrow } from "./shared";

/* ------------------------------------------------------------------ Cut and color */

type Cut = { cuts: number; on: number[] };
/** One slice of a circle, from the top round. */
function slice(index: number, cuts: number, r = 86) {
  if (cuts === 1) return `M100 ${100 - r}A${r} ${r} 0 1 1 99.99 ${100 - r}Z`;
  const at = (turn: number) => {
    const angle = (turn * 2 * Math.PI) / cuts - Math.PI / 2;
    return `${(100 + r * Math.cos(angle)).toFixed(2)} ${(100 + r * Math.sin(angle)).toFixed(2)}`;
  };
  return `M100 100L${at(index)}A${r} ${r} 0 ${cuts < 2 ? 1 : 0} 1 ${at(index + 1)}Z`;
}
export const fraction_bar = element<Cut>({
  start: (setup) => ({ cuts: setup.startCuts, on: [] }),
  answer: (_, { cuts, on }) => (on.length ? { cuts, colored: on.length } : null),
  Board: ({ setup, state: { cuts, on }, set, tell }) => {
    const flip = (index: number) => {
      const next = on.includes(index) ? on.filter((other) => other !== index) : [...on, index];
      set({ cuts, on: next });
    };
    const part = (whole: number, index: number) => {
      const id = whole * cuts + index;
      return {
        role: "button",
        tabIndex: 0,
        "aria-pressed": on.includes(id),
        "aria-label": `${setup.wholes > 1 ? `Whole ${whole + 1}, ` : ""}part ${index + 1} of ${cuts}`,
        fill: on.includes(id) ? ORANGE : "#fff",
        stroke: FOREST,
        strokeWidth: 4,
        className: "px-part",
        onClick: () => flip(id),
        onKeyDown: (event: React.KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          flip(id);
        },
      };
    };
    return (
      <div className="px-board px-cut">
        <div className={`px-wholes px-wholes-${setup.look}`} data-count={setup.wholes}>
          {range(setup.wholes).map((whole) =>
            setup.look === "circle" ? (
              <svg key={whole} className="px-svg" viewBox="10 10 180 180">
                {range(cuts).map((index) => <path key={`${cuts}-${index}`} d={slice(index, cuts)} strokeLinejoin="round" {...part(whole, index)} />)}
              </svg>
            ) : (
              <svg key={whole} className="px-svg" viewBox="0 0 604 124">
                {range(cuts).map((index) => <rect key={`${cuts}-${index}`} x={2 + (index * 600) / cuts} y="2" width={600 / cuts} height="120" {...part(whole, index)} />)}
              </svg>
            ),
          )}
        </div>
        <div className="px-knife" role="group" aria-label="Cut it into">
          <span>Cut it into</span>
          <div>
            {(setup.cuts as number[]).map((count) => (
              <button
                key={count}
                type="button"
                aria-pressed={cuts === count}
                aria-label={`${count} equal parts`}
                onClick={() => {
                  if (count === cuts) return;
                  set({ cuts: count, on: [] });
                  tell(`Cut into ${count} equal parts.`);
                }}
              >
                {count}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Balance scale */

type Weights = { on: number[]; moved: boolean };
export const balance = element<Weights>({
  start: () => ({ on: [], moved: false }),
  answer: (setup, { on, moved }) => (moved && on.length ? [plain(on.reduce((sum, index) => add(sum, frac(setup.weights[index])), frac(0)))] : null),
  Board: ({ setup, state: { on }, set, tell }) => {
    const weights: string[] = setup.weights;
    // A weight can be a number, or a sum to work out such as "6 × 6".
    const heavy = (item: string) => item.split("×").reduce((product, part) => product * (frac(part.trim()).n / frac(part.trim()).d), 1);
    const total = (list: string[]) => list.reduce((sum, item) => sum + heavy(item), 0);
    const right = total(setup.right) + total(on.map((index) => weights[index]));
    const heavier = total(setup.left) - right;
    const tilt = heavier === 0 ? 0 : -Math.sign(heavier) * Math.min(13, 4 + Math.abs(heavier) * 0.9);
    const lean = (tilt * Math.PI) / 180;
    const arm = 190;
    const [lx, ly] = [260 - arm * Math.cos(lean), 74 - arm * Math.sin(lean)];
    const [rx, ry] = [260 + arm * Math.cos(lean), 74 + arm * Math.sin(lean)];
    const put = (index: number, there: boolean) => {
      set({ on: there ? [...on, index] : on.filter((other) => other !== index), moved: true });
      tell(there ? `${weights[index]} is on the scale.` : `${weights[index]} is off the scale.`);
    };
    const pan = (x: number, y: number) => (
      <g stroke={FOREST}>
        <path d={`M${x} ${y}l-62 92M${x} ${y}l62 92`} strokeWidth="2.6" fill="none" />
        <path d={`M${x - 78} ${y + 92}q78 48 156 0z`} fill={LIME} strokeWidth="3.4" strokeLinejoin="round" />
      </g>
    );
    const share = (x: number, y: number) => ({ left: `${(x / 520) * 100}%`, top: `${((y + 92) / 290) * 100}%` });
    return (
      <DragBoard
        tell={tell}
        className="px-balance"
        onMove={({ piece, to }) => {
          const index = Number(piece);
          const there = to === "pan";
          if (on.includes(index) === there) return false;
          put(index, there);
        }}
      >
        <div className="px-scale">
          <svg className="px-svg" viewBox="0 0 520 290" role="img" aria-label={heavier === 0 ? "The scale is level" : heavier > 0 ? "The left side is lower" : "The right side is lower"}>
            <path d="M260 88 222 278H298Z" fill={SAND} stroke={FOREST} strokeWidth="3" strokeLinejoin="round" />
            <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={FOREST} strokeWidth="10" strokeLinecap="round" />
            <circle cx="260" cy="74" r="12" fill={ORANGE} stroke={FOREST} strokeWidth="3" />
            {pan(lx, ly)}
            {pan(rx, ry)}
          </svg>
          <div className="px-pan" style={share(lx, ly)}>
            {(setup.left as string[]).map((weight, index) => <span key={index} className="px-weight px-fixed">{weight}</span>)}
          </div>
          <Place id="pan" label="on the right side" className="px-pan" style={share(rx, ry)}>
            {(setup.right as string[]).map((weight, index) => <span key={index} className="px-weight px-fixed">{weight}</span>)}
            {on.map((index) => (
              <Piece key={index} id={String(index)} label={`${weights[index]}, on the scale. Tap to take it off`} className="px-weight px-in" onTap={() => put(index, false)}>{weights[index]}</Piece>
            ))}
          </Place>
        </div>
        <Place id="tray" label="off the scale" className="px-tray">
          {weights.map((weight, index) =>
            on.includes(index) ? null : (
              <Piece key={index} id={String(index)} label={weight} className="px-weight" onTap={() => put(index, true)}>{weight}</Piece>
            ),
          )}
        </Place>
      </DragBoard>
    );
  },
});

/* ------------------------------------------------------------------ Fill it up */

type Level = { at: number; moved: boolean };
export const fill_to = element<Level>({
  start: (setup) => ({ at: steps(frac(setup.from), frac(setup.start), frac(setup.step)), moved: false }),
  answer: (setup, { at, moved }) => (moved ? [plain(add(frac(setup.from), times(frac(setup.step), at)))] : null),
  Board: ({ setup, state: { at }, set, tell }) => {
    const [from, step] = [frac(setup.from), frac(setup.step)];
    const count = steps(from, frac(setup.to), step);
    const value = (mark: number) => add(from, times(step, mark));
    const go = (to: number) => {
      const next = clamp(to, 0, count);
      if (next === at) return;
      set({ at: next, moved: true });
      tell(setup.look === "hundred square" ? `${next} boxes colored.` : `At mark ${next} of ${count}.`);
    };
    const square = setup.look === "hundred square";
    const dial = setup.look === "scale";
    // Which marks get a number: enough to read the scale by, never one for every tiny mark.
    const named = (mark: number) => {
      const here = value(mark);
      if (dial) return mark % 4 === 0;
      if (step.d === 1) return count <= 12 || here.n % 5 === 0;
      return here.d === 1 || (step.d === 8 && here.d <= 4);
    };
    const slider = sliderProps(square ? "Boxes colored" : dial ? "The needle" : "The level", at, count, `mark ${at} of ${count}`, go);

    const boxAt = ({ x, y }: { x: number; y: number }) => clamp(Math.floor(x / 34), 0, 9) + clamp(Math.floor(y / 34), 0, 9) * 10 + 1;
    const squareSlide = useSlide((point, first) => {
      const box = boxAt(point);
      go(first && box === at ? box - 1 : box);
    });
    const jugSlide = useSlide(({ y }) => go(Math.round(((330 - y) / 290) * count)));
    const dialSlide = useSlide(({ x, y }) => {
      const turn = (Math.atan2(x - 170, 178 - y) * 180) / Math.PI;     // 0 is straight up
      go(Math.round(((turn + 130) / 260) * count));
    });

    let drawing: React.ReactNode;
    if (square)
      drawing = (
        <svg className="px-svg px-slide" viewBox="-3 -3 346 346" {...squareSlide}>
          {range(100).map((box) => <rect key={box} x={(box % 10) * 34} y={Math.floor(box / 10) * 34} width="34" height="34" fill={box < at ? ORANGE : "#fff"} stroke={FOREST} strokeWidth="1.4" />)}
          <rect width="340" height="340" fill="none" stroke={FOREST} strokeWidth="5" {...slider} />
        </svg>
      );
    else if (dial) {
      const hand = (mark: number, r: number) => {
        const turn = (((mark / count) * 260 - 130) * Math.PI) / 180;
        return { x: 170 + r * Math.sin(turn), y: 178 - r * Math.cos(turn) };
      };
      const tip = hand(at, 104);
      drawing = (
        <svg className="px-svg px-slide" viewBox="0 0 340 350" {...dialSlide}>
          <path d="M56 26H284L268 46H72Z" fill={SAND} stroke={FOREST} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="170" cy="190" r="146" fill={LIME} stroke={FOREST} strokeWidth="5" />
          <circle cx="170" cy="178" r="124" fill="#fff" stroke={FOREST} strokeWidth="4" />
          {range(count + 1).map((mark) => {
            const [a, b, c] = [hand(mark, 120), hand(mark, named(mark) ? 102 : 110), hand(mark, 82)];
            return (
              <g key={mark}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={FOREST} strokeWidth={named(mark) ? 4 : 2} />
                {named(mark) ? <Mark x={c.x} y={c.y + 6} text={written(value(mark))} size={18} /> : null}
              </g>
            );
          })}
          <text x="170" y="256" fontSize="20" textAnchor="middle" className="px-svg-text">{setup.unit}</text>
          <g {...slider}>
            <line x1="170" y1="178" x2={tip.x} y2={tip.y} stroke="transparent" strokeWidth="36" />
            <line className="px-knob" x1="170" y1="178" x2={tip.x} y2={tip.y} stroke={ORANGE} strokeWidth="8" strokeLinecap="round" />
          </g>
          <circle cx="170" cy="178" r="11" fill={FOREST} />
        </svg>
      );
    } else {
      const level = 330 - (at / count) * 290;
      const water = setup.look === "tank";
      drawing = (
        <svg className="px-svg px-slide" viewBox="0 0 400 372" {...jugSlide}>
          {setup.look === "tank" ? null : <path d="M300 104H340Q372 104 372 140V214Q372 250 340 250H300" fill="none" stroke={FOREST} strokeWidth="13" strokeLinecap="round" />}
          <path d="M112 20V320Q112 344 136 344H276Q300 344 300 320V20Z" fill="#fff" />
          <path d={`M112 ${level}H300V320Q300 344 276 344H136Q112 344 112 320Z`} fill={water ? "#a9d8e6" : ORANGE} />
          <path d="M112 20V320Q112 344 136 344H276Q300 344 300 320V20" fill="none" stroke={FOREST} strokeWidth="6" strokeLinecap="round" />
          {range(count + 1).map((mark) => {
            const y = 330 - (mark / count) * 290;
            return (
              <g key={mark}>
                <line x1="115" x2={named(mark) ? 156 : 138} y1={y} y2={y} stroke={FOREST} strokeWidth={named(mark) ? 3.6 : 2} />
                {named(mark) ? <Mark x={98} y={y + (value(mark).d > 1 ? -3 : 7)} text={written(value(mark))} anchor="end" size={20} /> : null}
              </g>
            );
          })}
          <g {...slider}>
            <rect x="112" y={level - 22} width="188" height="44" fill="transparent" />
            <line className="px-knob" x1="116" x2="296" y1={level} y2={level} stroke={FOREST} strokeWidth="5" />
            <circle cx="262" cy={level} r="13" fill={SUN} stroke={FOREST} strokeWidth="4" />
          </g>
          {setup.unit ? <text x="206" y="366" fontSize="20" textAnchor="middle" className="px-svg-text">{setup.unit}</text> : null}
        </svg>
      );
    }
    return (
      <div className={`px-board px-fill${square ? " px-fill-square" : ""}`}>
        {drawing}
        <div className="px-array-row">
          {square ? <Stepper label="Rows of 10" onMinus={() => go(at - 10)} onPlus={() => go(at + 10)} minusOff={at < 10} plusOff={at > count - 10}>10 boxes</Stepper> : null}
          <Stepper label={square ? "Boxes" : "Level"} onMinus={() => go(at - 1)} onPlus={() => go(at + 1)} minusOff={at <= 0} plusOff={at >= count}>{square ? "1 box" : null}</Stepper>
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Two lines tied together */

/** Stops for each mark: 1, or 2 when the question asks about a spot halfway between two marks. */
function stops(setup: { top: { step: string }; ask: string }): number {
  const [ask, step] = [frac(setup.ask), frac(setup.top.step)];
  return frac(`${ask.n * step.d}/${ask.d * step.n}`).d;
}
const along = (step: string, stop: number, each: number) => frac(`${frac(step).n * stop}/${frac(step).d * each}`);

export const double_line = element<Level>({
  start: () => ({ at: 0, moved: false }),
  answer: (setup, { at, moved }) => (moved ? [plain(along(setup.bottom.step, at, stops(setup)))] : null),
  Board: ({ setup, state: { at }, set, tell }) => {
    const last = setup.marks - 1;
    const each = stops(setup);
    const top = (mark: number) => written(along(setup.top.step, mark, 1));
    const here = (stop: number) => plainText(written(along(setup.top.step, stop, each)));
    const go = (to: number) => {
      const next = clamp(to, 0, last * each);
      if (next === at) return;
      set({ at: next, moved: true });
      tell(`${setup.top.label}: ${here(next)}.`);
    };
    const W = useNarrow() ? 420 : 700;
    const [left, wide] = W === 420 ? [30, 360] : [60, 580];
    const spot = (mark: number) => left + (mark / last) * wide;
    const slide = useSlide(({ x }) => go(Math.round(((x - left) / wide) * last * each)));
    return (
      <div className="px-board px-double">
        <svg className="px-svg px-slide" viewBox={`0 0 ${W} 290`} {...slide}>
          <text x={left - 18} y="26" fontSize="21" className="px-svg-text">{setup.top.label}</text>
          <text x={left - 18} y="280" fontSize="21" className="px-svg-text">{setup.bottom.label}</text>
          {[104, 184].map((y) => <line key={y} x1={left - 18} x2={left + wide + 18} y1={y} y2={y} stroke={FOREST} strokeWidth="4" strokeLinecap="round" />)}
          {range(each > 1 ? last * each : 0).map((stop) => [104, 184].map((y) => (
            <line key={`${stop} ${y}`} x1={spot(stop / each)} x2={spot(stop / each)} y1={y - 6} y2={y + 6} stroke={FOREST} strokeWidth="2" />
          )))}
          {range(last + 1).map((mark) => (
            <g key={mark}>
              {[104, 184].map((y) => <line key={y} x1={spot(mark)} x2={spot(mark)} y1={y - 11} y2={y + 11} stroke={FOREST} strokeWidth="3" />)}
              <Mark x={spot(mark)} y={top(mark).includes("{") ? 56 : 74} text={top(mark)} />
              {mark < 2 ? <Mark x={spot(mark)} y={226} text={written(times(frac(setup.bottom.step), mark))} /> : null}
            </g>
          ))}
          <g className="px-rider" style={{ transform: `translateX(${spot(at / each)}px)` }} {...sliderProps("The marker", at, last * each, `${setup.top.label} ${here(at)}`, go)}>
            <rect x="-26" y="84" width="52" height="120" fill="transparent" />
            <line className="px-knob" x1="0" x2="0" y1="90" y2="198" stroke={ORANGE} strokeWidth="8" strokeLinecap="round" />
            <circle cx="0" cy="104" r="14" fill={ORANGE} stroke={FOREST} strokeWidth="4" />
            <circle cx="0" cy="184" r="14" fill={ORANGE} stroke={FOREST} strokeWidth="4" />
          </g>
        </svg>
        <div className="px-array-row">
          <Stepper label="Marker" onMinus={() => go(at - 1)} onPlus={() => go(at + 1)} minusOff={at <= 0} plusOff={at >= last * each} />
        </div>
      </div>
    );
  },
});
