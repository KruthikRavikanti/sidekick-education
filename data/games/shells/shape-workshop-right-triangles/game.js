// Shape Workshop: Right Triangles. Skill 4.G.A.2-2.
// Right triangles in any position: the child stretches a band round three pegs to make a triangle with exactly one square corner, then one with none, then right triangles standing on a corner with no side straight across or straight up.
// The known slip: thinking a right triangle must sit flat on one side, so the tilted one is not built
Sidekick.game(Sidekick.shell({
  shell: "shapes",
  title: "Shape Workshop: Right Triangles",
  emoji: "📐",
  premise: "The robot wants triangle pets with one square corner. Any way up!",
  outro: "A right triangle has one square corner. It can point any way.",
  hint: "Look for one corner that is square, like the corner of a page.",
  tag: "right_triangles_face_one_way",
  rounds: [
    { want: { sides: 3, right: 1 }, sample: [[1, 1], [1, 4], [4, 4]], trap: [[1, 4], [3, 1], [5, 4]] },
    { want: { sides: 3, right: 0 }, sample: [[1, 4], [3, 1], [5, 4]], trap: [[1, 1], [1, 4], [4, 4]] },
    { want: { sides: 3, right: 1, tilt: true }, sample: [[0, 1], [2, 0], [4, 4]], trap: [[1, 1], [1, 4], [4, 4]] },
    { want: { sides: 3, right: 1, tilt: true }, sample: [[1, 3], [3, 4], [5, 0]], trap: [[4, 1], [4, 4], [1, 4]] },
    { alt: [{ want: { sides: 3, right: 1, tilt: true }, sample: [[0, 3], [2, 4], [4, 0]], trap: [[1, 1], [1, 4], [4, 4]] }, { want: { sides: 3, right: 1, tilt: true }, sample: [[1, 1], [3, 0], [5, 4]], trap: [[4, 1], [4, 3], [1, 3]] }, { want: { sides: 3, right: 1, tilt: true }, sample: [[0, 1], [2, 0], [4, 4]], trap: [[1, 0], [1, 3], [4, 3]] }] }
  ],
}));
