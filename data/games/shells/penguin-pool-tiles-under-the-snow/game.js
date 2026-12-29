// Penguin Pool: Tiles Under the Snow. Skill 2.G.A.2-2. Find the total number of squares in rows and columns.
// The known slip: adding rows and columns, 3 + 4 = 7.
Sidekick.game(Sidekick.shell({
  shell: "penguinpool",
  title: "Penguin Pool: Tiles Under the Snow",
  emoji: "❄️",
  premise: "Snow hides the pool floor. Only the first row and the first column peek out. How many tiles does it take?",
  outro: "Count row by row: 3 rows of 4 is 4, 8, 12.",
  hint: "Every row has the same number. Load one row at a time.",
  tag: "adds_rows_and_columns",
  sky: "aurora",
  rounds: [
    { order: [3, 4], story: "The baby pool: 3 rows of 4. How many tiles?" },
    { order: [2, 5], story: "A foot bath: 2 rows of 5. How many tiles?" },
    { order: [4, 4], story: "The seal wants a big square: 4 rows of 4!" },
    { order: [3, 5], by: "col", story: "3 rows of 5. This time load columns!" },
    { alt: [{ order: [4, 5], story: "The deep pool: 4 rows of 5. How many tiles?" }, { order: [5, 3], story: "The long slide: 5 rows of 3. How many tiles?" }, { order: [3, 6], by: "col", story: "The race pool: 3 rows of 6. How many tiles?" }] },
  ],
}));
