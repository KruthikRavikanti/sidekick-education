// Seal Show: Toss the Rest. Skill K.OA.A.3-1. Split a number into two parts with real things.
// The known slip: adding the whole and the part, 5 = 3 + 8.
Sidekick.game(Sidekick.shell({
  shell: "sealshow",
  title: "Seal Show: Toss the Rest",
  emoji: "🦭",
  premise: "Two seals share the balls. One seal has some already. Toss the rest to the other one!",
  outro: "One number can be split in lots of ways.",
  hint: "Count all the balls on both seals. Stop when that is the whole number.",
  tag: "adds_whole_and_part",
  tent: "pool",
  rounds: [
    { split: [5, 3], trap: 8 },
    { split: [5, 1], trap: 6 },
    { split: [6, 4], trap: 10 },
    { split: [8, 3], trap: 8 },
    { alt: [
      { split: [9, 5], trap: 9 },
      { split: [10, 7], trap: 10 },
      { split: [7, 2], trap: 9 }
    ] }
  ],
}));
