// Snack Machine: Tables and Dots. Skill 8.F.A.1-2.
// Telling functions from non-functions in tables and graphs: the snack machine comes back as a table of x and y and as dots on a grid, and the child removes rows or dots until every x has exactly one y.
// The known slip: checking for two dots side by side (a level line) instead of two dots above each other
Sidekick.game(Sidekick.shell({
  shell: "vending",
  title: "Snack Machine: Tables and Dots",
  emoji: "📈",
  premise: "The same machines, written as a table and as dots on a grid. Find the ones that jam.",
  outro: "On a graph, two dots above each other mean one x with two y. That is not a function.",
  hint: "Look at one x at a time. Does it have more than one y?",
  tag: "uses_the_horizontal_line_test",
  rounds: [
    { table: true, pairs: [[0, 1], [1, 1], [2, 0], [2, 3]] },
    { graph: true, pairs: [[0, 1], [1, 3], [1, 1], [2, 1], [3, 2]] },
    { graph: true, pairs: [[0, 2], [1, 2], [2, 2], [3, 2]] },
    { table: true, pairs: [[0, 4], [1, 0], [1, 2], [2, 4], [3, 1], [3, 3]] },
    { alt: [{ graph: true, pairs: [[0, 0], [1, 2], [2, 2], [2, 4], [3, 1], [4, 1]] }, { graph: true, pairs: [[0, 3], [0, 1], [1, 3], [2, 0], [3, 3], [4, 2]] }, { table: true, pairs: [[0, 0], [1, 3], [1, 1], [2, 3], [4, 2], [4, 0]] }, { graph: true, pairs: [[0, 1], [1, 4], [1, 1], [2, 3], [3, 1], [4, 3]] }] }
  ],
}));
