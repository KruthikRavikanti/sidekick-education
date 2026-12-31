// No Reflection: Gary at the Mirror. Skill 6.NS.C.6-1. Opposite numbers are just as far from 0, on the other side.
// The slip: the opposite is the fraction turned over, so the opposite of 1/2 is 2. Then Gary stands in the dining room, and there are two of them.
Sidekick.game(Sidekick.shell({
  shell: "standin",
  title: "No Reflection: Gary at the Mirror",
  emoji: "🪞",
  premise: "Count Viktor has a date and no reflection. Gary from accounting stands in for it. Put him at the opposite number.",
  outro: "The opposite of a number is just as far from 0, on the other side. The number stays, the sign changes.",
  hint: "How far from the mirror is Viktor? Go just as far on the other side.",
  tag: "opposite_as_flipped_fraction",
  rounds: [
    { mirror: [1, 2] },
    { mirror: [-1, 3] },
    { mirror: [3, 2], reach: 2, up: true },
    { mirror: [-1, 4], ask: "Viktor will appear at −{1/4}. Put Gary at −(−{1/4})." },
    { alt: [
      { mirror: [-2, 3], reach: 2, ask: "Viktor will appear at −{2/3}. Put Gary at −(−{2/3})." },
      { mirror: [2, 3], reach: 2, up: true },
      { mirror: [-3, 2], reach: 2, ask: "Viktor will appear at −{3/2}. Put Gary at −(−{3/2})." }] }
  ],
  spares: [
    { mirror: 2 },
    { mirror: -3, up: true },
    { mirror: [1, 4] },
    { mirror: [-1, 2], up: true, ask: "Viktor will hover at −{1/2}. Put Gary at −(−{1/2})." }
  ],
}));
