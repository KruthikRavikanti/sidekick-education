"use client";

import { useEffect, useRef } from "react";
import { DragBoard, Piece, Place } from "../drag";
import { MathText } from "../math";
import { pop } from "../sound";
import { element, range } from "./shared";

/** One number being built: a whole part, and the top and bottom of a fraction once there is one. */
type Box = { minus: boolean; whole: string; frac: boolean; top: string; bottom: string; part: "whole" | "top" | "bottom" };
type Tiles = { boxes: Box[]; at: number };
const EMPTY: Box = { minus: false, whole: "", frac: false, top: "", bottom: "", part: "whole" };

function typed(box: Box): string | null {
  const sign = box.minus ? "-" : "";
  if (!box.frac) return box.whole ? sign + box.whole : null;
  // An unfinished fraction goes to the server as it is, which says "Check your number."
  return box.top || box.bottom || box.whole ? `${sign}${box.whole ? `${box.whole} ` : ""}${box.top}/${box.bottom}` : null;
}

function press(box: Box, key: string): Box {
  if (key === "minus") return { ...box, minus: !box.minus };
  if (key === "fraction") return box.frac ? { ...box, part: box.part === "top" ? "bottom" : "top" } : { ...box, frac: true, part: "top" };
  if (key === "slash") {
    // Typed as 3/4: what is already there becomes the top.
    if (box.frac) return { ...box, part: "bottom" };
    return { ...box, frac: true, top: box.whole, whole: "", part: "bottom" };
  }
  const now = box[box.part];
  if (now.length >= 9 || (key === "." && (now.includes(".") || box.part !== "whole"))) return box;
  return { ...box, [box.part]: now === "0" && key !== "." ? key : now + key };
}
function back(box: Box): Box {
  if (box[box.part]) return { ...box, [box.part]: box[box.part].slice(0, -1) };
  if (box.part === "bottom") return { ...box, part: "top" };
  if (box.part === "top") return { ...box, frac: false, bottom: "", part: "whole" };
  return { ...box, minus: false };
}
const spoken = (box: Box) => (typed(box) ?? "").replace("-", "negative ") || "empty";

export const number_tiles = element<Tiles>({
  start: (setup) => ({ boxes: setup.boxes.map(() => EMPTY), at: 0 }),
  answer: (_, { boxes }) => {
    const all = boxes.map(typed);
    return all.every(Boolean) ? all : null;
  },
  Board: ({ setup, state, set, tell }) => {
    const { boxes, at } = state;
    const latest = useRef(state);
    latest.current = state;
    const extra = new Set<string>(setup.extraTiles);

    function change(index: number, next: (box: Box) => Box) {
      const now = latest.current;
      const changed = next(now.boxes[index]);
      const list = now.boxes.map((box, place) => (place === index ? changed : box));
      set({ boxes: list, at: index });
      tell(spoken(changed));
    }
    const change_ = useRef(change);
    change_.current = change;

    // A real keyboard types too. Every sign works, whether or not its tile is on the table.
    useEffect(() => {
      function onKey(event: KeyboardEvent) {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const target = event.target as HTMLElement | null;
        if (target?.closest("input, textarea, select")) return;
        const here = latest.current.at;
        const key = event.key;
        if (/^[0-9]$/.test(key) || key === ".") change_.current(here, (box) => press(box, key));
        else if (key === "-" || key === "−") change_.current(here, (box) => press(box, "minus"));
        else if (key === "/") change_.current(here, (box) => press(box, "slash"));
        else if (key === "Backspace") change_.current(here, back);
        else return;
        event.preventDefault();
        pop();
      }
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, []);

    const tile = (id: string, label: string, face: React.ReactNode = label) => (
      <Piece key={id} id={id} label={label} className="px-tile" onTap={() => change(at, (box) => press(box, id))}>
        {face}
      </Piece>
    );
    const part = (index: number, name: Box["part"], empty: string) => {
      const box = boxes[index];
      const live = at === index && box.part === name;
      return (
        <Place id={`${index}:${name}`} label={empty} className={`px-digits-in${live ? " px-live" : ""}${box.frac && name === "whole" && !box.whole ? " px-maybe" : ""}`}>
          <button
            type="button"
            aria-label={`${empty}: ${box[name] || "empty"}${live && box[name] ? ". Tap to take the last one off" : ""}`}
            onClick={(event) => {
              event.stopPropagation();
              if (live) change(index, back);
              else set({ boxes: boxes.map((other, place) => (place === index ? { ...other, part: name } : other)), at: index });
            }}
          >
            {[...box[name]].map((digit, place) => (
              <span key={place} className="px-tile px-stuck">{digit}</span>
            ))}
          </button>
        </Place>
      );
    };
    return (
      <DragBoard
        tell={tell}
        className="px-number"
        onMove={({ piece, to }) => {
          if (!to?.includes(":")) return false;
          const [index, name] = to.split(":") as [string, Box["part"]];
          change(Number(index), (box) => press({ ...box, part: name }, piece));
        }}
      >
        <div className="px-boxes">
          {(setup.boxes as { before: string; after: string }[]).map((words, index) => {
            const box = boxes[index];
            return (
              <div key={index} className="px-answer">
                {words.before ? <span><MathText text={words.before} /></span> : null}
                <div className={`px-box${at === index ? " px-box-live" : ""}`}>
                  {box.minus ? <button type="button" className="px-tile px-stuck" aria-label="Take the minus off" onClick={() => change(index, (now) => ({ ...now, minus: false }))}>−</button> : null}
                  {part(index, "whole", box.frac ? "Whole number, if there is one" : "Your number")}
                  {box.frac ? (
                    <div className="px-frac-box">
                      {part(index, "top", "Top number")}
                      <i aria-hidden="true" />
                      {part(index, "bottom", "Bottom number")}
                    </div>
                  ) : null}
                </div>
                {words.after ? <span><MathText text={words.after} /></span> : null}
              </div>
            );
          })}
        </div>
        <div className="px-tray px-tiles">
          {range(10).map((digit) => tile(String(digit), String(digit)))}
          {extra.has("decimal point") ? tile(".", "decimal point", ".") : null}
          {extra.has("minus") ? tile("minus", "minus", "−") : null}
          {extra.has("fraction") ? (
            tile("fraction", "fraction", <span className="px-frac-tile" aria-hidden="true"><i /><b /><i /></span>)
          ) : null}
          <button type="button" className="px-tile px-back" aria-label="Take the last one off" onClick={() => { pop(); change(at, back); }}>⌫</button>
        </div>
      </DragBoard>
    );
  },
});
