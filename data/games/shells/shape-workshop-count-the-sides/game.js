// Shape Workshop: Count the Sides. Skill 2.G.A.1-2.
// Building a shape with a given number of sides, played by stretching a band round pegs to make a shape pet.
// Miscounting the sides (a 4-sided pet when 3 were asked for) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "shapes",
  title: "Shape Workshop: Count the Sides",
  emoji: "🔷",
  premise: "Stretch a band round the pegs and make a shape pet!",
  outro: "Every corner you tap makes one more side.",
  hint: "Count the corners you tapped. That is how many sides.",
  tag: "miscounts_the_sides",
  rounds: [
    { want: { sides: 3 }, sample: [[1, 3], [3, 1], [4, 3]], trap: [[1, 1], [3, 1], [3, 3], [1, 3]] },
    { want: { sides: 4 }, sample: [[1, 1], [4, 1], [4, 3], [1, 3]], trap: [[1, 3], [2, 1], [4, 3]] },
    { want: { sides: 5 }, sample: [[2, 0], [4, 1], [4, 3], [1, 3], [1, 1]], trap: [[1, 1], [4, 1], [4, 3], [1, 3]] },
    { want: { sides: 6 }, sample: [[2, 0], [3, 0], [4, 2], [3, 4], [2, 4], [1, 2]], trap: [[2, 0], [4, 1], [4, 3], [1, 3], [1, 1]] },
    { alt: [
      { want: { sides: 5 }, sample: [[2, 0], [4, 1], [4, 3], [1, 3], [1, 1]], trap: [[2, 0], [3, 0], [4, 2], [3, 4], [2, 4], [1, 2]] },
      { want: { sides: 6 }, sample: [[2, 0], [3, 0], [4, 2], [3, 4], [2, 4], [1, 2]], trap: [[2, 0], [4, 1], [4, 3], [1, 3], [1, 1]] },
      { want: { sides: 3, right: 1 }, sample: [[1, 1], [1, 3], [4, 3]], trap: [[1, 3], [2, 1], [4, 3]] },
    ] },
  ],
}));
