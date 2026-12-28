// Projection Map: Follow the Beam. Skill 8.G.A.3-3. A dilation from (0, 0) multiplies both coordinates, so the image stays on the same beam.
// The known slip: adding the scale factor to both numbers.
Sidekick.game(Sidekick.shell({
  shell: "projection",
  title: "Projection Map: Follow the Beam",
  emoji: "🔦",
  premise: "The projector stands at (0, 0). Drag every light to the spot where its beam lands on the wall.",
  outro: "To dilate from (0, 0), multiply both numbers by the scale factor.",
  hints: ["The light stays on the line from (0, 0) through the point.", "Multiply the first number. Then multiply the second one."],
  tag: "adds_the_scale_factor",
  rounds: [
    { kind: "dilate", pts: [[2, 5]], k: 3, range: [0, 20, 0, 16], trap: [[5, 8]], ask: "Make the moon 3 times as big! Dilate from (0, 0). Where does (2, 5) land?" },
    { kind: "dilate", pts: [[8, -4]], k: 0.5, range: [-2, 12, -7, 4], trap: [[4, -4]], ask: "The kids need it lower: half the size. Dilate by 0.5. Where does (8, −4) land?" },
    { kind: "dilate", pts: [[1, 1], [3, 1], [1, 2]], k: 3, range: [0, 11, 0, 8], trap: [[4, 4], [6, 4], [4, 5]], ask: "The tiny kite should fill the wall. Dilate it by 3. Move every corner." },
    { kind: "dilate", pts: [[-4, 6]], k: 1.5, step: 0.5, range: [-9, 4, -1, 10], trap: [[-2.5, 7.5]], ask: "A bit bigger, please. Dilate by 1.5. Where does (−4, 6) land?" },
    { alt: [{ kind: "dilate", pts: [[-2, 1], [1, 3], [2, -1]], k: 2, range: [-6, 6, -4, 7], trap: [[0, 3], [3, 5], [4, 1]], ask: "The crowd at the back cannot see. Dilate by 2. Move every corner." }, { kind: "dilate", pts: [[-1, 2], [2, 1], [1, -2]], k: 3, range: [-6, 8, -7, 7], trap: [[2, 5], [5, 4], [4, 1]], ask: "The crowd at the back cannot see. Dilate by 3. Move every corner." }, { kind: "dilate", pts: [[-6, 4], [4, 6], [6, -2]], k: 0.5, range: [-7, 7, -3, 7], trap: [[-3, 4], [2, 6], [3, -2]], ask: "The wall is too small for this one. Dilate by 0.5. Move every corner." }] }
  ],
}));
