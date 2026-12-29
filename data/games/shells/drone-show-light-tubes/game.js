// Drone Show: Light Tubes. Skill 6.G.A.3-2. The length of a side comes from the two coordinates that differ.
// The known slip: counting the points instead of the spaces, one too many.
Sidekick.game(Sidekick.shell({
  shell: "droneshow",
  title: "Drone Show: Light Tubes",
  emoji: "🛸",
  premise: "Cut each light tube so it fits exactly between two drones. The sky has no grid tonight.",
  outro: "The length is the distance between the two numbers that are different.",
  hint: "One number is the same in both points. Count the steps between the other two.",
  tag: "counts_points_not_units",
  rounds: [
    { tube: [[1, 1], [5, 1]], trap: 5 },
    { tube: [[-2, 4], [-2, -3]], trap: 8 },
    { tube: [[-5, -1], [-1, -1]], trap: 5 },
    { tube: [[4, 4], [4, -2]], trap: 7 },
    { alt: [
      { tube: [[-4, 3], [5, 3]], trap: 10 },
      { tube: [[-1, 5], [-1, -3]], trap: 9 },
      { tube: [[-5, -2], [2, -2]], trap: 8 }
    ] }
  ]
}));
