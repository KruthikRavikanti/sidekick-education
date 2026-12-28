// Claw Machine: Count Each Column. Skill K.MD.B.3-2. Put the rest in their columns and roll a number for each.
// The known slip: counting all the columns together.
Sidekick.game(Sidekick.shell({
  shell: "clawmachine",
  title: "Claw Machine: Count Each Column",
  emoji: "🐸",
  premise: "Some prizes are still loose! Put them away, then count every column.",
  outro: "One column, one number. Count only that kind.",
  hint: "Count only the frogs. Then count only the ducks.",
  tag: "counts_all_groups",
  booth: "mint",
  rounds: [
    { count: [["🐸", "frogs", 3], ["🦆", "ducks", 2]], rest: [0, 1, 0] },
    { count: [["🚗", "cars", 4], ["⛵", "boats", 4]], rest: [1] },
    { count: [["🐦", "birds", 2], ["🐞", "bugs", 5]], rest: [0, 1] },
    { count: [["⚽", "balls", 2], ["🪁", "kites", 0], ["🧸", "bears", 3]], rest: [0, 2] },
    { alt: [
      { count: [["🐶", "dogs", 1], ["🐱", "cats", 3], ["🐰", "bunnies", 2]], rest: [0, 1] },
      { count: [["🍎", "apples", 2], ["🍋", "lemons", 1], ["🍓", "berries", 4]], rest: [1, 0] },
      { count: [["🐟", "fish", 3], ["🐳", "whales", 1], ["🐢", "turtles", 2]], rest: [0, 2] },
    ] },
  ],
}));
