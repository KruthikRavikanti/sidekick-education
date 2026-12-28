// Drone Show: One Laser. Skill 6.G.A.3-1. Corners joined in the order of the list, and back to the first, make a polygon.
// The known slip: joining corners out of order, which makes a bow tie.
Sidekick.game(Sidekick.shell({
  shell: "droneshow",
  title: "Drone Show: One Laser",
  emoji: "🛸",
  premise: "One laser, one line, no jumping. Draw each shape round its corners, in order.",
  outro: "Follow the list, corner by corner, and close the shape at the start.",
  hint: "Find the next corner on the list: left or right first, then up or down.",
  tag: "corners_out_of_order",
  rounds: [
    { laser: [[1, 1], [5, 1], [5, 4], [1, 4]], extra: [[1, 5]], trap: [0, 2, 1, 3], name: "a rectangle" },
    { laser: [[0, 0], [5, 0], [5, 3]], extra: [[0, 5], [3, 5]], trap: [0, 3, 4], name: "a right triangle" },
    { laser: [[-4, -2], [1, -2], [3, 2], [-2, 2]], extra: [[-2, -4], [2, -2]], trap: [0, 2, 1, 3], name: "a parallelogram" },
    { laser: [[-3, -3], [3, -3], [3, 1], [0, 4], [-3, 1]], extra: [[1, 3], [4, 0]], trap: [0, 1, 3, 2, 4], name: "a house" },
    { alt: [
      { laser: [[-4, 3], [-1, 3], [-1, -1], [4, -1], [4, -4], [-4, -4]], extra: [[3, -4], [3, -1]], trap: [0, 1, 3, 2, 4, 5], name: "an L" },
      { laser: [[-5, -1], [1, -1], [1, -3], [5, 0], [1, 3], [1, 1], [-5, 1]], extra: [], trap: [0, 2, 1, 3, 4, 5, 6], name: "an arrow" },
      { laser: [[-4, -3], [4, -3], [2, 2], [-2, 2]], extra: [[-3, -4], [2, -2]], trap: [0, 2, 1, 3], name: "a trapezoid" }
    ] }
  ]
}));
