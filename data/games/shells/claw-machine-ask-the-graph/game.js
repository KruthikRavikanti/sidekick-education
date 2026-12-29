// Claw Machine: Ask the Graph. Skill GA-K-MDR.7.3-1. Read a picture graph and pack that many.
// The known slip: giving the tallest column for every question.
Sidekick.game(Sidekick.shell({
  shell: "clawmachine",
  title: "Claw Machine: Ask the Graph",
  emoji: "🍌",
  premise: "Kids picked their favorite snack. Read the graph and pack the drawer!",
  outro: "Look at the column the question asks about.",
  hint: "Which column is it? Count only that one.",
  tag: "always_the_tallest",
  booth: "gold",
  rounds: [
    { graph: [["🍎", "apples", 4], ["🍌", "bananas", 2], ["🍊", "oranges", 5]], pack: 1, trap: [1, 5] },
    { graph: [["🍓", "berries", 6], ["🍇", "grapes", 3], ["🍐", "pears", 4]], pack: 0, q: "most", trap: [1, 3] },
    { graph: [["🥕", "carrots", 5], ["🍪", "cookies", 7], ["🧀", "cheese", 2]], pack: 2, q: "least" },
    { graph: [["🍋", "lemons", 1], ["🍎", "apples", 6], ["🍌", "bananas", 4]], pack: 0 },
    { alt: [
      { graph: [["🍊", "oranges", 3], ["🍓", "berries", 7], ["🍐", "pears", 5]], pack: 2 },
      { graph: [["🍇", "grapes", 4], ["🍪", "cookies", 6], ["🥕", "carrots", 3]], pack: 2, q: "least" },
      { graph: [["🍌", "bananas", 7], ["🧀", "cheese", 3], ["🍎", "apples", 5]], pack: 2 },
    ] },
  ],
}));
