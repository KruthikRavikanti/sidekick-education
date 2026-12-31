// High Tide: A Roof for the Crabs. Skill 4.NF.B.3-1. Taking blocks away does not change how big one block is.
// The known slip: takes the tops away, but adds the bottoms: 7/8 - 3/8 = 4/16.
Sidekick.game(Sidekick.shell({
  shell: "hightide",
  sky: "sunset",
  title: "High Tide: A Roof for the Crabs",
  emoji: "🪚",
  premise: "Rain is coming! Saw a board and build a roof. Make it as long as the wall that stays.",
  outro: "Take some eighths away and the rest are still eighths.",
  hint: "How big is one block? Saw planks just like it.",
  tag: "takes_away_but_adds_bottoms",
  rounds: [
    { roof: 8, up: 7, take: 3, trap: [4, 16] },
    { roof: 6, up: 5, take: 1, trap: [4, 12] },
    { roof: 5, up: 1, add: 2, trap: [3, 10], tag: "adds_the_bottoms" },
    { roof: 12, up: 11, take: 4, trap: [7, 24], done: true, ask: "{11/12} stands. A wave takes {4/12}. Gull sawed 7 planks. Mend his roof!" },
    { alt: [
      { roof: 8, up: 6, take: 1, trap: [5, 16] },
      { roof: 10, up: 9, take: 3, trap: [6, 20] },
      { roof: 10, up: 4, add: 3, trap: [7, 20], tag: "adds_the_bottoms" }
    ] }
  ],
  spares: [
    { roof: 10, up: 10, take: 3, trap: [7, 20] },
    { roof: 8, up: 7, take: 2, trap: [5, 16], done: true, ask: "{7/8} stands. A wave takes {2/8}. Gull sawed 5 planks. Mend his roof!" },
    { roof: 8, up: 5, take: 2, trap: [3, 16] },
    { roof: 5, up: 4, take: 2, trap: [2, 10] },
    { roof: 8, up: 2, add: 3, trap: [5, 16], tag: "adds_the_bottoms" },
    { roof: 10, up: 4, add: 5, trap: [9, 20], tag: "adds_the_bottoms" },
    { roof: 4, up: 3, take: 1, trap: [2, 8] }
  ],
}));
