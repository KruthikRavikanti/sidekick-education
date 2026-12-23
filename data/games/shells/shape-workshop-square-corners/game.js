// Shape Workshop: Square Corners. Skill 3.G.A.1-1.
// Rectangles, squares and rhombuses by their properties, played by stretching a band round pegs to order.
// Going by how a shape looks or how it sits (a tilted square is "a diamond") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "shapes",
  title: "Shape Workshop: Square Corners",
  emoji: "🔷",
  premise: "The robot is picky! It wants pets with just the right corners and sides.",
  outro: "A shape is its sides and corners. Not how it sits.",
  hint: "Check each corner. Is it square? Are the sides the same?",
  tag: "goes_by_the_look",
  rounds: [
    { want: { sides: 4, right: 4 }, sample: [[1, 1], [4, 1], [4, 3], [1, 3]], trap: [[1, 1], [3, 1], [4, 3], [2, 3]] },
    { want: { sides: 4, right: 4, equal: true }, sample: [[1, 1], [3, 1], [3, 3], [1, 3]], trap: [[1, 1], [4, 1], [4, 3], [1, 3]] },
    { want: { sides: 4, right: 4, equal: true, tilt: true }, sample: [[2, 0], [4, 2], [2, 4], [0, 2]], trap: [[1, 1], [3, 1], [3, 3], [1, 3]] },
    { want: { sides: 4, right: 0, equal: true }, sample: [[2, 0], [3, 2], [2, 4], [1, 2]], trap: [[2, 0], [4, 2], [2, 4], [0, 2]] },
    { alt: [
      { want: { sides: 4, right: 4, tilt: true }, sample: [[1, 1], [2, 0], [4, 2], [3, 3]], trap: [[1, 1], [4, 1], [4, 3], [1, 3]] },
      { want: { sides: 3, right: 1, tilt: true }, sample: [[2, 0], [4, 2], [1, 1]], trap: [[1, 1], [1, 3], [4, 3]] },
      { want: { sides: 4, right: 4, equal: true, tilt: true }, sample: [[1, 1], [2, 0], [3, 1], [2, 2]], trap: [[1, 1], [3, 1], [3, 3], [1, 3]] },
      { want: { sides: 4, right: 0, equal: true }, sample: [[2, 0], [3, 2], [2, 4], [1, 2]], trap: [[1, 1], [3, 1], [3, 3], [1, 3]] },
    ] },
  ],
}));
