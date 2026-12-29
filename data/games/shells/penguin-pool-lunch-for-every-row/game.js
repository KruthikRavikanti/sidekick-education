// Penguin Pool: Lunch for Every Row. Skill 3.OA.A.3-2. Array and area problems within 100.
// The known slip: counting round the edge, not the inside.
Sidekick.game(Sidekick.shell({
  shell: "penguinpool",
  title: "Penguin Pool: Lunch for Every Row",
  emoji: "🐟",
  premise: "The whole colony sits in rows. Load just enough fish, and do not forget the middle!",
  outro: "Rows times how many in each row: 7 × 8 = 56.",
  hint: "Use the rope: 5 rows first, then the rest.",
  tag: "counts_the_edge",
  sky: "sunset",
  rounds: [
    { feed: [4, 6], story: "Lunch! 4 rows of 6 penguins. How many fish?" },
    { feed: [5, 7], story: "Movie night: 5 rows, 7 penguins in each. How many fish?" },
    { feed: [5, 9], as: "tiles", lab: "feet", story: "A pool is 5 feet by 9 feet. How many square feet?" },
    { feed: [7, 8], story: "The choir: 7 rows with 8 singers. How many fish?" },
    { alt: [{ feed: [6, 7], story: "The ice bus has 6 rows with 7 seats. How many fish?" }, { feed: [6, 8], as: "tiles", lab: "meters", story: "A dance floor is 6 meters by 8 meters. How many square meters?" }, { feed: [8, 9], story: "Class photo! 8 rows with 9 in each. How many fish?" }] },
  ],
}));
