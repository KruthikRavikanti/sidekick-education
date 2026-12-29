// Drone Show: Lights On. Skill 6.NS.C.6-4. Plot points with whole and half numbers in all four quadrants.
// The known slip: swapping x and y, so (-3, 2) lands on (2, -3).
Sidekick.game(Sidekick.shell({
  shell: "droneshow",
  title: "Drone Show: Lights On",
  emoji: "🛸",
  premise: "Two drones are missing from the picture. Fly them to their points, then switch the lights on.",
  outro: "x first: left or right. Then y: up or down.",
  hint: "Start in the middle. Go left or right for the first number, then up or down.",
  tag: "x_and_y_swapped",
  rounds: [
    { plot: [[-3, 2], [2, -3]], path: [[5, 4], [-3, 2], [-1, 0], [-1, -3], [1, -1], [2, -3]], name: "a paper plane" },
    { plot: [[-4.5, 2.5], [4, -2]], path: [[-4, -2], [-4.5, 2.5], [-2, 0.5], [0, 3.5], [2, 0.5], [4.5, 2.5], [4, -2]], name: "a crown" },
    { plot: [[2.5, 0.5], [-3, -2]], path: [[-5, 0], [-3, 2], [0, 2.5], [2.5, 0.5], [4.5, 2.5], [4.5, -2], [2.5, -0.5], [0, -2.5], [-3, -2]], name: "a fish" },
    { plot: [[1.5, -2], [-3, -4]], path: [[0, 5], [1.5, 2], [1.5, -2], [3, -4], [-3, -4], [-1.5, -2], [-1.5, 2]], name: "a rocket", ask: "Fly A to (1.5, −2). B goes 3 left and 4 down." },
    { alt: [
      { plot: [[-4.5, 1.5], [2.5, -4]], path: [[0, 4.5], [1, 1.5], [4.5, 1.5], [1.5, -0.5], [2.5, -4], [0, -2], [-2.5, -4], [-1.5, -0.5], [-4.5, 1.5], [-1, 1.5]], name: "a star" },
      { plot: [[-4.5, 0.5], [1.5, 3.5]], path: [[0, -4.5], [4.5, 0.5], [3.5, 3.5], [1.5, 3.5], [0, 1.5], [-1.5, 3.5], [-3.5, 3.5], [-4.5, 0.5]], name: "a heart" },
      { plot: [[-3, -3.5], [0.5, 4.5]], path: [[-4.5, -1], [-3, -3.5], [3, -3.5], [4.5, -1], [0.5, -1], [4, 0], [0.5, 4.5], [0, -1]], name: "a sail boat" }
    ] }
  ]
}));
