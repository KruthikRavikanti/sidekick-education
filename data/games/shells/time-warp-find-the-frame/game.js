// Time Warp: Find the Frame. Skill 7.NS.A.2-2. Dividing asks: at what time was the drone there? A negative time is before the start.
// The known slip: saying a negative cannot be divided, or losing its sign.
Sidekick.game(Sidekick.shell({
  shell: "timewarp",
  title: "Time Warp: Find the Frame",
  emoji: "📽️",
  premise: "We need the frame where the drone passed the star. Turn the wheel to find that second, before or after the start.",
  outro: "Dividing undoes multiplying, so the same sign rules work.",
  hints: ["Which way does it fly? Was it at the star before the start, or after?", "Count how many jumps reach the star. Before the start is a negative time."],
  tag: "cannot_divide_a_negative",
  hour: "night",
  rounds: [
    { kind: "divide", v: 9, at: -36, trap: 4, ask: "A star fell at −36. We fly right 9 a second. When were we there? −36 ÷ 9 = ?" },
    { kind: "divide", v: -6, at: -48, trap: -8, ask: "The next star is at −48. We fly left 6 a second. When? −48 ÷ (−6) = ?" },
    { kind: "divide", v: -7, at: 35, trap: 5, ask: "A comet passed 35. We fly left 7 a second. When? 35 ÷ (−7) = ?" },
    { kind: "divide", v: 2, at: -7, step: 0.5, trap: 3.5, ask: "A firefly blinked at −7. We creep right 2 a second. When? −7 ÷ 2 = ?" },
    { alt: [{ kind: "divide", v: 8, at: -44, step: 0.5, trap: 5.5, ask: "The last star is at −44. We fly right 8 a second. When? −44 ÷ 8 = ?" }, { kind: "divide", v: -4, at: -30, step: 0.5, trap: -7.5, ask: "The last star is at −30. We fly left 4 a second. When? −30 ÷ (−4) = ?" }, { kind: "divide", v: -6, at: 27, step: 0.5, trap: 4.5, ask: "The last star is at 27. We fly left 6 a second. When? 27 ÷ (−6) = ?" }] }
  ],
}));
