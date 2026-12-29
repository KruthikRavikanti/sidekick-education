// Drone Show: Four Quarters. Skill 6.NS.C.6-2. The two signs of a point decide its quadrant, and the quadrants have names.
// The known slip: ignoring the signs, or numbering the quadrants clockwise.
Sidekick.game(Sidekick.shell({
  shell: "droneshow",
  title: "Drone Show: Four Quarters",
  emoji: "🛸",
  premise: "The sky has four quarters. Send every drone to the right one before the lights go on.",
  outro: "Quadrant I is top right. Turn left for II, III and IV.",
  hint: "A minus first means left. A minus second means down.",
  tag: "quadrants_mixed_up",
  rounds: [
    { sort: [[-2, 5], [3, 4], [-4, -1]], trap: [1, 1, 1] },
    { names: true, trap: [1, 4, 3, 2] },
    { flip: [[4, 3, 2], [2, 5, 4]], trap: [4, 2] },
    { sort: [[5, -1], [-1, -5], [-3, 2]], trap: [2, 3, 4] },
    { alt: [
      { flip: [[3, 4, 4], [5, 2, 3]], trap: [2, 3] },
      { flip: [[1, 4, 2], [4, 1, 3]], trap: [4, 3] },
      { flip: [[2, 3, 4], [5, 4, 2]], trap: [2, 4] }
    ] }
  ]
}));
