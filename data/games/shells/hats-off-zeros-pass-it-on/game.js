// Hats Off: Zeros Pass It On. Skill 4.NBT.B.4-2. Subtract big numbers, also when the next places are 0.
// The mistake: a 0 that gets ten and lends one still counts as ten. 6,004 - 1,958 gives 4,156 and not 4,046.
Sidekick.game(Sidekick.shell({
  shell: "hatsoff",
  title: "Hats Off: Zeros Pass It On",
  emoji: "🐐",
  time: "dusk",
  premise: "A goat eats the hats, and the zeros have none! Open a big hat and pass one on.",
  outro: "A 0 gets ten, passes one on and keeps nine. Then take away in every place.",
  hint: "A 0 gets ten hats. How many does it keep when it passes one on?",
  tag: "zero_keeps_ten_after_lending",
  rounds: [
    { kind: "lend", a: 4003 },
    { kind: "minus", a: 6004, b: 1958 },
    { kind: "lend", a: 70006 },
    { kind: "minus", a: 80004, b: 35268, done: true },
    { alt: [
      { kind: "minus", a: 70003, b: 46518 },
      { kind: "minus", a: 80457, b: 20134, plain: true, tag: "every_zero_is_nine" },
      { kind: "minus", a: 50000, b: 27384 }
    ] }
  ],
  spares: [
    { kind: "lend", a: 5002 },
    { kind: "lend", a: 80001 },
    { kind: "lend", a: 20005 },
    { kind: "minus", a: 7000, b: 2846 },
    { kind: "minus", a: 9005, b: 3478 },
    { kind: "minus", a: 3002, b: 1657 },
    { kind: "minus", a: 40102, b: 18365, done: "right" }
  ]
}));
