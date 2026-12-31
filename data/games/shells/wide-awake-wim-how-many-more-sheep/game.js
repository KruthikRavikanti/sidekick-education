// Wide Awake Wim: How Many More Sheep? Skill 1.OA.B.4-1. Solve 10 - 8 by thinking 8 + ? = 10.
// The mistake: the child sees a plus and adds the two numbers that are there. 8 + ? = 10 gives 18.
Sidekick.game(Sidekick.shell({
  shell: "awakewim",
  title: "Wide Awake Wim: How Many More Sheep?",
  emoji: "🐑",
  premise: "Wim is a giant, and he can not sleep. Send just enough sheep over his bed!",
  outro: "10 − 8 is the part that is missing. Think 8 + ? = 10.",
  hint: "Start at the number Wim has. Count on, and stop at the big one.",
  tag: "adds_the_total_too",
  rounds: [
    { kind: "jump", a: 8, c: 10 },
    { kind: "caps", a: 7, c: 12 },
    { kind: "jump", a: 8, c: 13, from: 21 },
    { kind: "caps", a: 6, c: 14 },
    { alt: [
      { kind: "jump", a: 9, c: 16 },
      { kind: "jump", a: 8, c: 17 },
      { kind: "jump", a: 7, c: 11, from: 4 }
    ] }
  ],
  spares: [
    { kind: "jump", a: 6, c: 9 },
    { kind: "jump", a: 5, c: 11 },
    { kind: "jump", a: 9, c: 13 },
    { kind: "caps", a: 9, c: 12 },
    { kind: "caps", a: 7, c: 15, from: 22 },
    { kind: "caps", a: 4, c: 10 }
  ]
}));
