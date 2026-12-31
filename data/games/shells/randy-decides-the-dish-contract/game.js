// Randy Decides: The Dish Contract. Skill 7.SP.C.7-1. All tiles are equally likely: chance = tiles that mean Gus out of ALL tiles.
// The mistake: the wanted ones are compared with the rest (3 pink and 5 blue becomes 3/5, not 3/8).
Sidekick.game(Sidekick.shell({
  shell: "randy",
  title: "Randy Decides: The Dish Contract",
  emoji: "🧽",
  premise: "Randy the robot vacuum stops on a random tile. Whoever owns it washes the dishes. Get the chances right.",
  outro: "Same size tiles are equally likely. Chance: the wanted tiles out of all tiles, the wanted ones too.",
  hint: "On how many tiles can Randy stop? Count every single one.",
  tag: "part_over_the_rest",
  rounds: [
    { kind: "chalk", tiles: [3, 5] },
    { kind: "lay", want: [2, 7], mine: 2 },
    { kind: "chalk", nums: 6, hit: [5], want: "a 5" },
    { kind: "lay", want: [1, 3], mine: 4 },
    { alt: [
      { kind: "chalk", tiles: [5, 4, 3] },
      { kind: "chalk", tiles: [3, 4, 3] },
      { kind: "chalk", tiles: [2, 5, 4] }
    ] }
  ],
  spares: [
    { kind: "chalk", tiles: [2, 3, 4] },
    { kind: "chalk", tiles: [4, 7] },
    { kind: "lay", want: [3, 10], mine: 3 },
    { kind: "lay", want: [4, 9], mine: 4 },
    { kind: "chalk", nums: 9, hit: [1, 2, 3, 4], want: "a number under 5" },
    { kind: "chalk", nums: 8, hit: [6, 7, 8], want: "a number over 5" },
    { kind: "lay", want: [2, 5], mine: 4 },
    { kind: "lay", want: [1, 4], mine: 3 }
  ]
}));
