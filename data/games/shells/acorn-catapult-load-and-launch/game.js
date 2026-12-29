// Acorn Catapult: Load and Launch. Skill 1.OA.C.6-1. Add and subtract within 10, soon without counting every one.
// The known slip: counting everything again and coming out one short or one over.
Sidekick.game(Sidekick.shell({
  shell: "acorncatapult",
  season: "fall",
  title: "Acorn Catapult: Load and Launch",
  emoji: "🌰",
  premise: "Zip wants the snack in the floating log. Every acorn throws her one step. Park the log where she will land!",
  outro: "Know the sum, and you never have to count.",
  hint: "One full row in the basket is 5. How many more?",
  tag: "counts_every_fact",
  rounds: [
    { add: [5, 2], trap: 6 },
    { take: [10, 4], trap: 7 },
    { add: [6, 3], lid: true, trap: 8 },
    { take: [7, 7], lid: true, trap: 1, ask: "7 acorns in the basket. The jay takes all 7! Where will Zip land?" },
    { alt: [
      { add: [4, 6], lid: true, trap: 9 },
      { take: [9, 7], lid: true, trap: 3 },
      { add: [3, 5], lid: true, trap: 7 }
    ] }
  ],
}));
