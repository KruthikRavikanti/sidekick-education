"use client";

import { DragBoard, Piece, Place, sliderProps, Stepper, useSlide } from "../drag";
import { colorOf } from "../math";
import { add, frac, labelled, plain, steps, times, written } from "../number";
import { clamp, element, FOREST, LIME, Mark, ORANGE, range, SAND, SUN, useNarrow } from "./shared";

/* ------------------------------------------------------------------ Build a bar graph */

type Bars = { high: Record<string, number>; moved: boolean };
export const bar_graph = element<Bars>({
  start: (setup) => ({ high: { ...setup.start }, moved: false }),
  answer: (_, { high, moved }) => (moved ? high : null),
  Board: ({ setup, state: { high }, set, tell }) => {
    const names: string[] = setup.bars;
    const { step, most } = setup as { step: number; most: number };
    const lines = most / step;
    const W = useNarrow() ? 400 : 620;
    const [top, floor] = [18, 318];
    const y = (value: number) => floor - (value / most) * (floor - top);
    const wide = (W - 80) / names.length;
    const go = (name: string, to: number) => {
      const next = clamp(Math.round(to / step) * step, 0, most);
      if (next === high[name]) return;
      set({ high: { ...high, [name]: next }, moved: true });
      tell(`${name}: ${next}.`);
    };
    const slide = useSlide(({ x, y: at }, first) => {
      const index = clamp(Math.floor((x - 70) / wide), 0, names.length - 1);
      if (first) held.current = names[index];
      go(held.current, ((floor - at) / (floor - top)) * most);
    });
    return (
      <div className="px-board px-graph">
        {setup.facts ? <ul className="px-facts">{(setup.facts as string[]).map((fact) => <li key={fact}>{fact}</li>)}</ul> : null}
        <div className="px-graph-body">
          <svg className="px-svg px-slide" viewBox={`0 0 ${W} 330`} {...slide}>
            {range(lines + 1).map((line) => (
              <g key={line}>
                <line x1="66" x2={W - 8} y1={y(line * step)} y2={y(line * step)} stroke={line ? SAND : FOREST} strokeWidth={line ? 2 : 4} />
                <text x="54" y={y(line * step) + 7} fontSize="20" textAnchor="end" className="px-svg-text">{line * step}</text>
              </g>
            ))}
            {names.map((name, index) => {
              const x = 70 + index * wide + wide * 0.18;
              return (
                <g key={name} {...sliderProps(name, high[name], most, String(high[name]), (to) => go(name, high[name] + Math.sign(to - high[name]) * step))}>
                  <rect x={70 + index * wide} y={top} width={wide} height={floor - top} fill="transparent" />
                  <rect x={x} y={y(high[name])} width={wide * 0.64} height={floor - y(high[name])} fill={[ORANGE, LIME, SUN, SAND][index % 4]} stroke={FOREST} strokeWidth="4" />
                  <circle className="px-knob" cx={x + wide * 0.32} cy={y(high[name])} r="12" fill="#fff" stroke={FOREST} strokeWidth="4" />
                </g>
              );
            })}
          </svg>
          <div className="px-graph-names">
            {names.map((name) => (
              <Stepper key={name} label={name} onMinus={() => go(name, high[name] - step)} onPlus={() => go(name, high[name] + step)} minusOff={high[name] <= 0} plusOff={high[name] >= most}>{name}</Stepper>
            ))}
          </div>
        </div>
      </div>
    );
  },
});
/** The bar a finger started on: it keeps moving that one, even when the finger drifts over another. */
const held = { current: "" };

/* ------------------------------------------------------------------ Stack dots */

type Stacks = { dots: Record<string, number>; moved: boolean };
const HIGHEST = 8;
export const dot_plot = element<Stacks>({
  start: (setup) => {
    const [from, step] = [frac(setup.from), frac(setup.step)];
    return { dots: Object.fromEntries(range(steps(from, frac(setup.to), step) + 1).map((mark) => [plain(add(from, times(step, mark))), 0])), moved: false };
  },
  answer: (_, { dots, moved }) => (moved && Object.values(dots).some(Boolean) ? dots : null),
  Board: ({ setup, state: { dots }, set, tell }) => {
    const [from, step] = [frac(setup.from), frac(setup.step)];
    const count = steps(from, frac(setup.to), step);
    const change = (key: string, by: number) => {
      const next = clamp(dots[key] + by, 0, HIGHEST);
      if (next === dots[key]) return;
      set({ dots: { ...dots, [key]: next }, moved: true });
      tell(`${key}: ${next} ${next === 1 ? "dot" : "dots"}.`);
    };
    return (
      <div className="px-board px-dots">
        <div className="px-dot-columns" style={{ gridTemplateColumns: `repeat(${count + 1}, 1fr)` }}>
          {range(count + 1).map((mark) => {
            const value = add(from, times(step, mark));
            const key = plain(value);
            return (
              <div key={key} className="px-dot-column">
                <button type="button" className="px-dot-add" aria-label={`Add a dot over ${key}. It has ${dots[key]}`} onClick={() => change(key, 1)} onKeyDown={(event) => {
                  if (event.key === "Backspace" || event.key === "Delete" || event.key === "-") change(key, -1);
                }} />
                <div className="px-dot-stack">
                  {range(dots[key]).map((dot) =>
                    dot === dots[key] - 1 ? (
                      <button key={dot} type="button" className="px-dot px-dot-top" aria-label={`Take a dot off ${key}`} onClick={() => change(key, -1)} />
                    ) : <i key={dot} className="px-dot" />,
                  )}
                </div>
                <svg viewBox="-22 0 44 62" className="px-dot-mark" aria-hidden="true">
                  <line x1="0" x2="0" y1="0" y2="16" stroke={FOREST} strokeWidth="4" />
                  <Mark x={0} y={value.d > 1 ? 34 : 40} text={written(value)} size={22} />
                </svg>
              </div>
            );
          })}
        </div>
        {setup.unit ? <p className="px-axis">{setup.unit}</p> : null}
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Dots on a grid */

type Points = { points: [number, number][]; here: [number, number] | null };
export const grid_points = element<Points>({
  start: () => ({ points: [], here: null }),
  answer: (setup, { points }) => (points.length === setup.points ? points : null),
  Board: ({ setup, state: { points, here }, set, tell }) => {
    const { from, to } = setup as { from: number; to: number };
    const count = to - from;
    const S = 40;
    const X = (value: number) => 46 + (value - from) * S;
    const Y = (value: number) => 18 + (to - value) * S;
    const size = count * S + 64;
    const flip = (x: number, y: number) => {
      const without = points.filter((point) => point[0] !== x || point[1] !== y);
      const next = without.length < points.length ? without : ([...points, [x, y]] as [number, number][]).slice(-setup.points);
      set({ points: next, here: [x, y] });
      tell(without.length < points.length ? `Took the flag off ${x}, ${y}.` : `Flag at ${x}, ${y}.`);
    };
    const slide = useSlide(({ x, y }, first) => {
      if (first) flip(clamp(Math.round((x - 46) / S) + from, from, to), clamp(to - Math.round((y - 18) / S), from, to));
    });
    const at = here ?? [Math.max(0, from), Math.max(0, from)];
    const name = (value: number) => String(value).replace("-", "−");
    return (
      <div className="px-board px-grid">
        <svg
          className="px-svg px-slide"
          viewBox={`0 0 ${size + (setup.upLabel ? 24 : 0)} ${size + (setup.acrossLabel ? 26 : 0)}`}
          tabIndex={0}
          role="application"
          aria-label={`A grid from ${from} to ${to}. Arrow keys move, Enter puts a flag down. You are at ${at[0]}, ${at[1]}`}
          onKeyDown={(event) => {
            const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
            if (by) {
              const next: [number, number] = [clamp(at[0] + by[0], from, to), clamp(at[1] + by[1], from, to)];
              set({ points, here: next });
              tell(`${next[0]}, ${next[1]}`);
            } else if (event.key === "Enter" || event.key === " ") flip(at[0], at[1]);
            else return;
            event.preventDefault();
          }}
          {...slide}
        >
          <g transform={setup.upLabel ? "translate(24 0)" : undefined}>
            <rect x={X(from)} y={Y(to)} width={count * S} height={count * S} fill="#fff" />
            {range(count + 1).map((index) => {
              const value = from + index;
              const axis = value === 0;
              return (
                <g key={index} stroke={axis ? FOREST : SAND} strokeWidth={axis ? 4 : 2}>
                  <line x1={X(value)} x2={X(value)} y1={Y(to)} y2={Y(from)} />
                  <line x1={X(from)} x2={X(to)} y1={Y(value)} y2={Y(value)} />
                </g>
              );
            })}
            {range(count + 1).map((index) => {
              const value = from + index;
              return (
                <g key={index} fontSize="18" className="px-svg-text">
                  {from < 0 && value === 0 ? null : <text x={X(value)} y={Y(Math.max(0, from)) + 23} textAnchor="middle">{name(value)}</text>}
                  {value === 0 ? null : <text x={X(Math.max(0, from)) - 9} y={Y(value) + 6} textAnchor="end">{name(value)}</text>}
                </g>
              );
            })}
            {(setup.given as [number, number][]).map(([x, y]) => <circle key={`${x},${y}`} cx={X(x)} cy={Y(y)} r="8" fill={FOREST} />)}
            {here ? <circle className="px-grid-here" cx={X(at[0])} cy={Y(at[1])} r="15" fill="none" stroke={ORANGE} strokeWidth="3" strokeDasharray="5 5" /> : null}
            {points.map(([x, y]) => (
              <g key={`${x},${y}`} className="px-flag" stroke={FOREST} strokeWidth="3" strokeLinejoin="round">
                <line x1={X(x)} x2={X(x)} y1={Y(y)} y2={Y(y) - 34} />
                <path d={`M${X(x)} ${Y(y) - 34}l25 9-25 9z`} fill={ORANGE} />
                <circle cx={X(x)} cy={Y(y)} r="6.5" fill={FOREST} stroke="none" />
              </g>
            ))}
            {setup.acrossLabel ? <text x={X((from + to) / 2)} y={size + 14} fontSize="19" textAnchor="middle" className="px-svg-text">{setup.acrossLabel}</text> : null}
          </g>
          {setup.upLabel ? <text transform={`translate(18 ${Y((from + to) / 2)}) rotate(-90)`} fontSize="19" textAnchor="middle" className="px-svg-text">{setup.upLabel}</text> : null}
        </svg>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Show what works */

type Works = { at: number; dot: "open" | "filled"; side: "left" | "right"; moved: boolean };
export const inequality_line = element<Works>({
  start: (setup) => ({ ...setup.start, moved: false }),
  answer: (_, { at, dot, side, moved }) => (moved ? { at, dot, side } : null),
  Board: ({ setup, state, set, tell }) => {
    const { at, dot, side } = state;
    const { from, to } = setup as { from: number; to: number };
    const count = to - from;
    const narrow = useNarrow();
    const W = narrow ? 420 : 720;
    const X = (value: number) => 40 + ((value - from) / count) * (W - 80);
    const change = (by: Partial<Works>) => set({ ...state, ...by, moved: true });
    const go = (value: number) => {
      const next = clamp(value, from, to);
      if (next === at) return;
      change({ at: next });
      tell(`The dot is at ${next}.`);
    };
    const slide = useSlide(({ x }) => go(Math.round(((x - 40) / (W - 80)) * count) + from));
    const end = side === "right" ? W - 20 : 20;
    const every = count > 16 ? (narrow ? 4 : 2) : narrow ? 2 : 1;
    return (
      <div className="px-board px-works">
        <svg className="px-svg px-slide" viewBox={`0 0 ${W} 150`} {...slide}>
          <line x1="20" x2={W - 20} y1="66" y2="66" stroke={FOREST} strokeWidth="4" strokeLinecap="round" />
          {range(count + 1).map((index) => (
            <g key={index}>
              <line x1={X(from + index)} x2={X(from + index)} y1="54" y2="78" stroke={FOREST} strokeWidth="3" />
              {index % every === 0 ? <text x={X(from + index)} y="110" fontSize="21" textAnchor="middle" className="px-svg-text">{String(from + index).replace("-", "−")}</text> : null}
            </g>
          ))}
          <line x1={X(at)} x2={side === "right" ? end - 14 : end + 14} y1="66" y2="66" stroke={ORANGE} strokeWidth="15" />
          <path d={side === "right" ? `M${W - 30} 42 ${W - 2} 66 ${W - 30} 90Z` : "M30 42 2 66 30 90Z"} fill={ORANGE} />
          <g {...sliderProps("The dot", at, to, `${at}, ${dot === "open" ? "open" : "filled in"}`, go, from)}>
            <circle cx={X(at)} cy="66" r="30" fill="transparent" />
            <circle className="px-knob" cx={X(at)} cy="66" r="15" fill={dot === "open" ? "#fff" : FOREST} stroke={FOREST} strokeWidth="6" />
          </g>
        </svg>
        <div className="px-array-row">
          <Stepper label="Dot" onMinus={() => go(at - 1)} onPlus={() => go(at + 1)} minusOff={at <= from} plusOff={at >= to}>dot</Stepper>
          <button type="button" className="px-small-button px-dot-kind" aria-pressed={dot === "filled"} onClick={() => { change({ dot: dot === "open" ? "filled" : "open" }); tell(dot === "open" ? "Filled in." : "Open."); }}>
            <i className={dot === "open" ? "px-open" : ""} aria-hidden="true" /> {dot === "open" ? "Fill the dot" : "Empty the dot"}
          </button>
          <div className="px-sides" role="group" aria-label="Which way the line goes">
            {(["left", "right"] as const).map((way) => (
              <button key={way} type="button" aria-pressed={side === way} aria-label={`Goes ${way}`} onClick={() => { change({ side: way }); tell(`Goes ${way}.`); }}>{way === "left" ? "←" : "→"}</button>
            ))}
          </div>
        </div>
      </div>
    );
  },
});

/* ------------------------------------------------------------------ Spinner or bag */

type Chance = { parts: (string | null)[]; bag: string[]; pick: string };
export const chance = element<Chance>({
  start: (setup) => ({ parts: range(setup.look === "spinner" ? setup.parts : 0).map(() => null), bag: [], pick: setup.colors[0] }),
  answer: (setup, { parts, bag }) => {
    const all = setup.look === "spinner" ? parts : bag;
    if (setup.look === "spinner" ? !parts.every(Boolean) : !bag.length) return null;
    return Object.fromEntries((setup.colors as string[]).map((color) => [color, all.filter((one) => one === color).length]));
  },
  Board: ({ setup, state, set, tell }) => {
    const { parts, bag, pick } = state;
    const colors: string[] = setup.colors;
    if (setup.look === "bag")
      return (
        <DragBoard
          tell={tell}
          className="px-bag-board"
          onMove={({ piece, to }) => {
            if (piece.startsWith("in:")) {
              if (to === "bag") return false;
              set({ ...state, bag: bag.filter((_, index) => index !== Number(piece.slice(3))) });
            } else if (to === "bag" && bag.length < 60) set({ ...state, bag: [...bag, piece] });
            else return false;
          }}
        >
          <Place id="bag" label="in the bag" className="px-bag">
            {bag.map((color, index) => (
              <Piece key={index} id={`in:${index}`} label={`${color} marble in the bag. Tap to take it out`} className="px-marble px-in" onTap={() => set({ ...state, bag: bag.filter((_, place) => place !== index) })}>
                <i style={{ background: colorOf(color) }} />
              </Piece>
            ))}
          </Place>
          <div className="px-tray">
            {colors.map((color) => (
              <Piece key={color} id={color} label={`Add a ${color} marble`} className="px-marble px-marble-big" onTap={() => { if (bag.length < 60) set({ ...state, bag: [...bag, color] }); tell(`${color} marble added.`); }}>
                <i style={{ background: colorOf(color) }} />
                <small>{color}</small>
              </Piece>
            ))}
          </div>
        </DragBoard>
      );
    const count = parts.length;
    const paint = (index: number, color = pick) => {
      set({ ...state, parts: parts.map((now, place) => (place === index ? (now === color ? null : color) : now)) });
      tell(`Part ${index + 1}: ${parts[index] === color ? "blank" : color}.`);
    };
    const at = (turn: number, r: number) => {
      const angle = (turn * 2 * Math.PI) / count - Math.PI / 2;
      return `${(150 + r * Math.cos(angle)).toFixed(2)} ${(150 + r * Math.sin(angle)).toFixed(2)}`;
    };
    return (
      <div className="px-board px-spinner">
        <svg className="px-svg" viewBox="0 0 300 300">
          {parts.map((color, index) => (
            <path
              key={index}
              d={`M150 150L${at(index, 138)}A138 138 0 0 1 ${at(index + 1, 138)}Z`}
              fill={color ? colorOf(color) : "#fff"}
              stroke={FOREST}
              strokeWidth="4"
              strokeLinejoin="round"
              className="px-part"
              role="button"
              tabIndex={0}
              aria-label={`Part ${index + 1}, ${color ?? "blank"}`}
              onClick={() => paint(index)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                paint(index);
              }}
            />
          ))}
          <path d="M150 150 206 82" stroke={FOREST} strokeWidth="9" strokeLinecap="round" pointerEvents="none" />
          <circle cx="150" cy="150" r="14" fill={FOREST} pointerEvents="none" />
        </svg>
        <div className="px-colors" role="group" aria-label="Color to use">
          {colors.map((color) => (
            <button key={color} type="button" aria-pressed={pick === color} onClick={() => set({ ...state, pick: color })}>
              <i style={{ background: colorOf(color) }} aria-hidden="true" />
              {color}
            </button>
          ))}
        </div>
      </div>
    );
  },
});
