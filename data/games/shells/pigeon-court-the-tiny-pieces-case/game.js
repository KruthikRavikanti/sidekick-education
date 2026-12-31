// Pigeon Court: The Tiny Pieces Case. Skill 4.NF.A.1-2. 3/6 is the same bread as 1/2: smaller pieces, but more of them.
// The slip: smaller pieces must be less.
Sidekick.game(Sidekick.shell({
  shell: "pigeoncourt",
  sky: "gold",
  title: "Pigeon Court: The Tiny Pieces Case",
  emoji: "🕊️",
  premise: "Gus the pigeon says he was cheated, because his pieces are so small. You are the judge!",
  outro: "Cut bread into smaller pieces and you get more pieces, but not less bread.",
  hint: "Small pieces, but how many? Look where the bread ends.",
  tag: "smaller_pieces_is_less",
  rounds: [
    { scales: [[1, 2, 3, 6]], ask: "Bea got {1/2}. Gus got {3/6}. Who got more? Push the pans!" },
    { match: [2, 3], by: 2, trap: 5, ask: "Bea has {2/3}. How many {1/6} pieces are just as much?" },
    { scales: [[1, 3, 3, 6], [3, 4, 6, 8]], ask: "Two hungry cases! How will each scale stand?" },
    { match: [3, 4], by: 3, trap: 10, ask: "Bea has {3/4}. How many {1/12} pieces are just as much?" },
    { alt: [
      { scales: [[1, 2, 4, 8], [2, 5, 6, 10]], ask: "Two cases! How will each scale stand?" },
      { scales: [[1, 4, 3, 8], [2, 3, 8, 12]], ask: "Two new cases! How will each scale stand?" },
      { scales: [[3, 4, 6, 8], [1, 2, 4, 6]], ask: "Two loud cases! How will each scale stand?" }
    ] }
  ],
  spares: [
    { scales: [[1, 3, 3, 6]], ask: "Bea got {1/3}. Gus got {3/6}. How will the scale stand?" },
    { scales: [[1, 3, 2, 6]], ask: "Bea got {1/3}. Gus got {2/6}. Who got more? Push the pans!" },
    { scales: [[1, 4, 4, 8]], ask: "Bea got {1/4}. Gus got {4/8}. How will the scale stand?" },
    { match: [1, 4], by: 2, trap: 3, ask: "Bea has {1/4}. How many {1/8} pieces are just as much?" },
    { match: [3, 5], by: 2, trap: 7, ask: "Bea has {3/5}. How many {1/10} pieces are just as much?" }
  ],
}));
