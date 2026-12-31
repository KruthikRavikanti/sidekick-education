// Square Meal: Two Become One. Skill 8.G.B.6-1. Two squares, two cuts, two swings: one square with the same food in it. So 9 + 16 = 25 and the new one is 5 wide.
// The slip: the widths add up, 3 + 4 = 7, as if (3 + 4) squared were 9 + 16.
Sidekick.game(Sidekick.shell({
  shell: "squaremeal",
  title: "Square Meal: Two Become One",
  emoji: "🍽️",
  premise: "A very square food critic eats one square dish, never two. Cut, swing and serve.",
  outro: "Two cuts, two swings, and nothing got lost. That is why a² + b² = c².",
  hint: "How many little squares are there to eat? Count both dishes.",
  tag: "adds_the_widths_not_the_squares",
  rounds: [
    { kind: "plate", legs: [3, 4] },
    { kind: "plate", legs: [6, 8], cut: true },
    { kind: "sauce", legs: [2, 3] },
    { kind: "second", leg: 5, plate: 13 },
    { alt: [
      { kind: "plate", legs: [8, 15], cut: true },
      { kind: "plate", legs: [9, 12], cut: true },
      { kind: "plate", legs: [16, 12], cut: true }
    ] }
  ],
  spares: [
    { kind: "plate", legs: [7, 24] },
    { kind: "plate", legs: [10, 24] },
    { kind: "plate", legs: [21, 20], cut: true },
    { kind: "plate", legs: [18, 24], cut: true },
    { kind: "sauce", legs: [3, 5] },
    { kind: "sauce", legs: [4, 2] },
    { kind: "second", leg: 6, plate: 10 },
    { kind: "second", leg: 15, plate: 39 }
  ]
}));
