// Spider Web: Pull a Corner. Skill 4.G.A.2-1. Shapes are sorted by their parallel and perpendicular sides, whichever way they lean.
// The known slip: missing parallel sides that are not level.
Sidekick.game(Sidekick.shell({
  shell: "spiderweb",
  sky: "dusk",
  title: "Spider Web: Pull a Corner",
  emoji: "🕷️",
  premise: "Pull the loose corner of the frame until its sides are just right.",
  outro: "Shapes get their names from their sides: parallel or not, square corners or not.",
  hint: "Look at two facing sides. Do they lean the same way?",
  tag: "only_level_sides",
  rounds: [
    { bend: "two", fixed: [[2, 1], [6, 1], [6, 5]], from: [4, 4], to: [2, 5], trap: [4, 5] },
    { bend: "two", fixed: [[1, 5], [3, 1], [7, 2]], from: [4, 4], to: [5, 6], trap: [5, 5] },
    { bend: "one", asOne: true, fixed: [[1, 4], [4, 1], [7, 2]], from: [4, 6], to: [5, 4], trap: [6, 4], teach: 1, hint: "Make D lean one side the same way as the side facing it." },
    { bend: "square", asCorner: true, fixed: [[1, 2], [5, 1], [7, 5]], from: [2, 5], to: [5, 6], trap: [4, 5], teach: 1, hint: "Think of a square leaf in corner C. D goes along its edge." },
    { alt: [{ bend: "two", fixed: [[2, 0], [7, 2], [6, 6]], from: [3, 4], to: [1, 4], trap: [1, 6] }, { bend: "rect", asCorner: true, fixed: [[1, 3], [3, 1], [7, 5]], from: [3, 5], to: [5, 7], trap: [4, 5] }, { bend: "one", asOne: true, fixed: [[2, 0], [5, 1], [7, 5]], from: [3, 4], to: [1, 3], trap: [1, 5] }] }
  ],
}));
