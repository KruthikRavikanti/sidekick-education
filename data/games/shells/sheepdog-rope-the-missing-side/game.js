// Sheepdog Rope: The Missing Side. Skill 3.MD.D.8-2. The rope is the whole way round, so the sides you know use up part of it.
// The known slip: takes away only one side, or forgets to split what is left between two sides.
Sidekick.game(Sidekick.shell({
  shell: "sheepdog",
  title: "Sheepdog Rope: The Missing Side",
  emoji: "🐑",
  premise: "Biscuit runs a rope round the sheep. Pull the wall until the rope closes just right!",
  outro: "The rope is the whole way round. All the sides share it.",
  hint: "Use up rope for the sides you know. Then share what is left.",
  tag: "takes_away_one_side",
  sky: "morning",
  rounds: [
    { rope: 20, square: true, trap: 10, hint: "Four sides share 20. How much does each get?" },
    { rope: 30, two: 10, trap: 10, hint: "10 and 10 are used. That leaves 10 for two sides." },
    { rope: 24, tri: [9, 8], trap: 15, hint: "Take away 9. Then take away 8 too." },
    { rope: 26, two: 8, trap: 10, hint: "8 and 8 make 16. What is left is for two sides." },
    { alt: [{ rope: 36, square: true, trap: 18 }, { rope: 28, two: 9, trap: 10 }, { rope: 25, tri: [10, 7], trap: 15 }] },
  ],
}));
