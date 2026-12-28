// Penguin Pool: Rows and Columns. Skill 2.G.A.2-1. Split a rectangle into rows and columns of same-size squares.
// The known slip: squares of different sizes.
Sidekick.game(Sidekick.shell({
  shell: "penguinpool",
  title: "Penguin Pool: Rows and Columns",
  emoji: "🐧",
  premise: "Swim class starts soon! Pull lane ropes so every penguin gets a square of the same size.",
  outro: "Rows go across, columns go down, and all squares are the same size.",
  hint: "One rope makes two parts. Leave the same room on both sides.",
  tag: "squares_of_different_sizes",
  sky: "day",
  rounds: [
    { ropes: [2, 2], story: "4 babies learn to swim. 2 rows, 2 columns!" },
    { ropes: [2, 3], story: "The seal team wants 2 rows and 3 columns!" },
    { ropes: [3, 3], story: "9 divers need room: 3 rows, 3 columns!" },
    { ropes: [2, 4], story: "Race day! 2 rows and 4 columns!" },
    { alt: [{ ropes: [3, 4], story: "Big party: 3 rows and 4 columns!" }, { ropes: [3, 2], story: "Slow swimmers: 3 rows and 2 columns!" }, { ropes: [2, 5], story: "The ring dance: 2 rows and 5 columns!" }] },
  ],
}));
