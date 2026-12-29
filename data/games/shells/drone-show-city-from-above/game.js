// Drone Show: City from Above. Skill 6.NS.C.8-1. Use points in all four quadrants to solve a problem.
// The known slip: counting from the other axis, so (-4, 3) lands on (3, -4).
Sidekick.game(Sidekick.shell({
  shell: "droneshow",
  title: "Drone Show: City from Above",
  emoji: "🛸",
  premise: "The city lies below like a map. Fly to the one point that finishes each picture.",
  outro: "Points with the same x stand above each other. Points with the same y stand side by side.",
  hint: "Work out x and y one at a time. Which points share a number with yours?",
  tag: "counts_from_the_other_axis",
  rounds: [
    { solve: [-4, -1], given: [[-4, 3], [2, 3], [2, -1]], pic: "rect", trap: [-1, -4], ask: "Three corners of a rectangle are lit. Fly to the fourth." },
    { solve: [3, -4], given: [[3, 4]], pic: "mirror", river: "x", trap: [-3, 4], ask: "Fly to the mirror image of (3,\u00a04) across the river.", why: "The river runs along x. Across it, only up and down change." },
    { solve: [-5, -3], given: [[-5, 4], [3, -3]], pic: "cross", cross: 1, trap: [3, 4], ask: "Find the spot with the x of (−5,\u00a04) and the y of (3,\u00a0−3).", why: "Take −5 from the first point and −3 from the second: (−5, −3)." },
    { solve: [-1, 2], given: [[-5, 2], [3, 2]], pic: "mid", mid: 1, trap: [2, -1], ask: "Land halfway between the towers at (−5,\u00a02) and (3,\u00a02)." },
    { alt: [
      { solve: [-2, -4], given: [[-2, 1], [5, 1], [5, -4]], pic: "rect", trap: [-4, -2], ask: "Three corners of a rectangle are lit. Fly to the fourth." },
      { solve: [-4, -2], given: [[4, -2]], pic: "mirror", river: "y", trap: [4, 2], ask: "Fly to the mirror image of (4,\u00a0−2) across the river." },
      { solve: [4, -3], given: [[4, 2], [-1, -3]], pic: "cross", cross: 1, trap: [-1, 2], ask: "Find the spot with the x of (4,\u00a02) and the y of (−1,\u00a0−3)." },
      { solve: [3, 1], given: [[3, 4], [3, -2]], pic: "mid", mid: 1, trap: [1, 3], ask: "Land halfway between the towers at (3,\u00a04) and (3,\u00a0−2)." }
    ] }
  ]
}));
