// Garden Plots: Rows Of. Skill 3.OA.A.1-1.
// Reading 3 x 4 as 3 rows of 4, played by growing a garden bed to match.
// Reading it as 3 + 4 and making one row of 7 is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "garden",
  title: "Garden Plots: Rows Of",
  emoji: "🌻",
  premise: "Bunnies come to lunch! Pull the bed until every bunny has its own row.",
  outro: "3 rows of 4 means 4, three times.",
  hint: "How many rows? How many in each row?",
  tag: "adds_the_two_numbers",
  rounds: [
    { grow: [2, 3], trap: [1, 5] },
    { grow: [3, 4], trap: [1, 7] },
    { grow: [4, 2], trap: [1, 6] },
    { grow: [3, 5], trap: [1, 8] },
    { alt: [{ grow: [2, 6], trap: [1, 8] }, { grow: [4, 3], trap: [1, 7] }, { grow: [5, 2], trap: [1, 7] }, { grow: [3, 6], trap: [1, 9] }, { grow: [4, 5], trap: [1, 9] }] },
  ],
}));
