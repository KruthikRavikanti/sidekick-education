// Projection Map: Light Every Tile. Skill 7.G.A.1-2. The scale works across and up, so one plan square covers k by k real squares.
// The known slip: multiplying the plan area by the scale once and not twice.
Sidekick.game(Sidekick.shell({
  shell: "projection",
  title: "Projection Map: Light Every Tile",
  emoji: "💡",
  premise: "The plan is tiny. The wall is huge. Find out how many tiles of light it takes to cover the real thing.",
  outro: "Lengths are multiplied once. Areas are multiplied twice, across and up.",
  hints: ["Look at one plan square. How wide is it on the real wall? How tall?", "If 1 cm is 4 m, one square is 4 tiles wide and 4 tiles tall."],
  tag: "scale_factor_once_for_area",
  rounds: [
    { kind: "tiles", cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], k: 4, trap: [4, 1], ask: "A dark café wants light. The plan says 1\u00a0cm\u00a0:\u00a04\u00a0m. Light it all." },
    { kind: "tiles", cells: [[0, 0], [1, 0], [0, 1], [1, 1]], k: 5, unit: "in|ft", trap: [5, 1], ask: "The skate shop pays by the tile. The plan says 1\u00a0in\u00a0:\u00a05\u00a0ft. Light them all." },
    { kind: "tiles", cells: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], k: 3, trap: [3, 1], ask: "The school hall bends round a corner. 1\u00a0cm\u00a0:\u00a03\u00a0m. Light every tile." },
    { kind: "tiles", cells: [[0, 0], [1, 0], [0, 1], [1, 1]], k: 2.5, step: 0.5, trap: [2.5, 1], ask: "The library is odd: 1\u00a0cm\u00a0:\u00a02.5\u00a0m. Half tiles are allowed. Light it all." },
    { alt: [{ kind: "tiles", cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], k: 5, trap: [5, 1], ask: "City hall, the biggest wall in town. 1\u00a0cm\u00a0:\u00a05\u00a0m. Light every tile." }, { kind: "tiles", cells: [[0, 0], [1, 0], [2, 0], [1, 1]], k: 4, unit: "in|ft", trap: [4, 1], ask: "The theater front has a bump on it. 1\u00a0in\u00a0:\u00a04\u00a0ft. Light every tile." }, { kind: "tiles", cells: [[0, 0], [1, 0], [2, 0], [3, 0]], k: 3, trap: [1, 3], ask: "The long garden wall. 1\u00a0cm\u00a0:\u00a03\u00a0m. Light every tile." }] }
  ],
}));
