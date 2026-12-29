// Ice Cream Truck: Catch Up. Skill 3.MD.B.3-3.
// The known slip: difference without scale.
Sidekick.game(Sidekick.shell({
  shell: "icetruck",
  title: "Ice Cream Truck: Catch Up",
  emoji: "🚐",
  time: "dusk",
  premise: "The short tower wants to be as tall! Send the right number of kids, then watch it grow.",
  outro: "Count the missing scoops, then use the key.",
  hint: "How many scoops are missing? Every scoop is a whole van of kids.",
  tag: "difference_without_scale",
  rounds: [
    { graph: { mint: 6, lemon: 2 }, "catch": ["mint", "lemon"], key: 5, trap: 4 },
    { graph: { cherry: 4, grape: 1 }, "catch": ["cherry", "grape"], key: 10, trap: 3, few: true },
    { graph: { berry: 3, peach: 7, mint: 4 }, "catch": ["peach", "mint"], key: 2, trap: 3 },
    { graph: { cocoa: 5, cherry: 4.5, lemon: 2 }, "catch": ["cherry", "lemon"], key: 10, trap: 3, few: true },
    { alt: [
      { graph: { grape: 4, mint: 7, berry: 3 }, "catch": ["mint", "berry"], key: 5, trap: 4 },
      { graph: { lemon: 2, cherry: 6, peach: 1 }, "catch": ["cherry", "peach"], key: 4, trap: 5, few: true },
      { graph: { cocoa: 2, grape: 5.5, lemon: 3 }, "catch": ["grape", "lemon"], key: 10, trap: 3 },
    ] },
  ],
}));
