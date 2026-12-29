// Claw Machine: Lift Off the Extras. Skill 1.MD.C.4-3. Match two columns and lift off the extra ones.
// The known slip: answering with the bigger count, or adding.
Sidekick.game(Sidekick.shell({
  shell: "clawmachine",
  title: "Claw Machine: Lift Off the Extras",
  emoji: "🕹️",
  premise: "Two columns, not the same! Lift off the extra ones to see how many more.",
  outro: "How many more is only the extra ones, not the whole column.",
  hint: "Tie them in pairs. The ones with no partner are extra.",
  tag: "bigger_count_not_difference",
  booth: "night",
  rounds: [
    { graph: [["🍎", "apples", 5], ["🍇", "grapes", 3], ["🍐", "pears", 4]], extra: [0, 1] },
    { graph: [["🐱", "cats", 3], ["🐶", "dogs", 6], ["🐰", "bunnies", 4]], extra: [1, 2] },
    { graph: [["🚗", "cars", 7], ["🚀", "rockets", 4], ["⛵", "boats", 2]], extra: [1, 2], less: true, trap: 4 },
    { graph: [["🐞", "bugs", 5], ["🐝", "bees", 7], ["🐦", "birds", 2]], extra: [1, 2] },
    { alt: [
      { graph: [["⚽", "balls", 3], ["🪁", "kites", 6], ["🪀", "yoyos", 5]], extra: [1, 0] },
      { graph: [["🐸", "frogs", 7], ["🐟", "fish", 3], ["🐢", "turtles", 5]], extra: [0, 1], less: true },
      { graph: [["🍪", "cookies", 4], ["🥕", "carrots", 7], ["🧀", "cheese", 6]], extra: [1, 0] },
    ] },
  ],
}));
