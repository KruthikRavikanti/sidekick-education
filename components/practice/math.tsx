"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ART: Record<string, string> = {
  "⚽": "ball", "⭐": "star", "🌰": "acorn", "🌳": "tree", "🌸": "flower", "🍎": "apple", "🍓": "strawberry",
  "🍪": "cookie", "🎁": "present", "🎈": "balloon", "🎩": "hat", "🐌": "snail", "🐚": "shell", "🐝": "bee",
  "🐞": "ladybug", "🐟": "fish", "🐢": "turtle", "🐧": "penguin", "🐭": "mouse", "🐰": "bunny", "🐱": "cat",
  "🐸": "frog", "🐻": "bear", "🐿": "squirrel", "🖍": "crayon", "🚗": "car", "🥕": "carrot", "🥚": "egg",
  "🦀": "crab", "🦆": "duck", "🦋": "butterfly", "🧁": "cupcake", "🧣": "scarf", "🧦": "sock",
};
/** The drawing for a thing, by its emoji or its name. */
export const artUrl = (thing: string) => `/practice/art/${ART[thing.replace("\uFE0F", "")] ?? thing}.webp`;

export function Art({ thing, size, className }: { thing: string; size?: number; className?: string }) {
  return (
    <img
      className={className}
      src={artUrl(thing)}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}

/** A stacked fraction reads as "3 over 4" to a screen reader. */
function Stacked({ top, bottom }: { top: string; bottom: string }) {
  return (
    <span className="px-frac">
      <span className="sr-only">{` ${top} over ${bottom} `}</span>
      <span aria-hidden="true">
        <span>{top}</span>
        <span>{bottom}</span>
      </span>
    </span>
  );
}

/** Text with stacked fractions: {3|4} is three fourths, 2{1|4} is two and a fourth. */
export function MathText({ text }: { text: string }) {
  // A fraction stays on one line with its whole number and with the comma or period after it.
  const parts = text.split(/([^\s{}]*\{[^{}|]+\|[^{}|]+\}[^\s{}]*)/);
  return (
    <>
      {parts.map((part, index) => {
        const match = /^([^{}]*)\{([^{}|]+)\|([^{}|]+)\}([^{}]*)$/.exec(part);
        return match ? (
          <span key={index} className="px-together">
            {match[1]}
            <Stacked top={match[2]} bottom={match[3]} />
            {match[4]}
          </span>
        ) : part;
      })}
    </>
  );
}
/** The same text in plain words, for labels: "3/4", "2 1/4". */
export const plainText = (text: string) =>
  text.replace(/(\d?)\{([^{}|]+)\|([^{}|]+)\}/g, (_, whole: string, top: string, bottom: string) =>
    `${whole}${whole ? " " : ""}${top}/${bottom}`);

const BEADS: Record<string, string> = {
  red: "#e4695a", blue: "#6fa8dc", green: "#b7ce63", yellow: "#ffd45c", orange: "#f79256", purple: "#aa6da3",
  black: "#1c1b22", white: "#ffffff",
};
export const colorOf = (name: string) => BEADS[name] ?? "#f79256";

/** One word drawn as a shape or a bead. */
export function Drawn({ word, size = 40 }: { word: string; size?: number }) {
  const line = { stroke: "#054a29", strokeWidth: 3, strokeLinejoin: "round" as const };
  const body =
    word in BEADS ? (
      <circle cx="20" cy="20" r="17" fill={BEADS[word]} {...line} />
    ) : word === "ball" ? (
      <circle cx="20" cy="20" r="16" fill="#f79256" {...line} />
    ) : word === "square" ? (
      <rect x="5" y="5" width="30" height="30" rx="2" fill="#b7ce63" {...line} />
    ) : word === "triangle" ? (
      <path d="M20 4 37 35H3Z" fill="#ffd45c" {...line} />
    ) : word === "star" ? (
      <path d="m20 3 5.2 10.9 11.9 1.5-8.8 8.3 2.3 11.9L20 29.7 9.4 35.6l2.3-11.9L2.9 15.4l11.9-1.5Z" fill="#ffd45c" {...line} />
    ) : word === "heart" ? (
      <path d="M20 35C5 26 3 17 5 11 7 5 16 4 20 12 24 4 33 5 35 11c2 6 0 15-15 24Z" fill="#f79256" {...line} />
    ) : null;
  if (!body) return <>{word}</>;
  return (
    <svg className="px-drawn" viewBox="0 0 40 40" width={size} height={size} role="img" aria-label={word}>
      {body}
    </svg>
  );
}
/** "ball, square, ball" as a row of shapes. */
export function DrawnRow({ words, size }: { words: string; size?: number }) {
  return (
    <span className="px-drawn-row">
      {words.split(", ").map((word, index) => (
        <Drawn key={index} word={word} size={size} />
      ))}
    </span>
  );
}

/** Pictures tell the activity when they can't be shown: nobody answers a puzzle they can't see. */
export const PictureTrouble = createContext<(id: string, broken: boolean) => void>(() => undefined);

export function Picture({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [attempt, setAttempt] = useState(0);
  const [broken, setBroken] = useState(false);
  const report = useContext(PictureTrouble);
  useEffect(() => {
    report(src, broken);
    return () => report(src, false);
  }, [report, src, broken]);
  if (broken)
    return (
      <span className="px-picture-off">
        This picture didn’t load.
        <span
          className="button secondary"
          role="button"
          tabIndex={0}
          onClick={(event) => {
            event.stopPropagation();
            setBroken(false);
            setAttempt((value) => value + 1);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
            setBroken(false);
            setAttempt((value) => value + 1);
          }}
        >
          Try again
        </span>
      </span>
    );
  return (
    <img
      key={attempt}
      className={className}
      src={`/practice/${src}${attempt ? `?again=${attempt}` : ""}`}
      alt={alt}
      draggable={false}
      onError={() => setBroken(true)}
    />
  );
}
