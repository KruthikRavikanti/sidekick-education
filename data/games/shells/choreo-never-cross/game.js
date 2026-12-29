// Choreo: Never Cross. Skill 8.G.A.1-3. Parallel lines stay parallel after a slide, a turn or a flip.
// The known slip: thinking a turn makes them cross. Here two unequal ends really do cross once the beams light up.
Sidekick.game(Sidekick.shell({
  shell: "choreo",
  title: "Choreo: Never Cross",
  emoji: "🚁",
  premise: "Two lanes of dancers move as one. Set lane 2 so the light beams never cross, even across the whole city.",
  outro: "Parallel lines stay parallel after any slide, turn or flip.",
  hint: "Count the tiles between the two lanes, at both ends.",
  tag: "parallel_lines_cross",
  crews: ["🌊", "🔥", "⭐", "🌙", "🍉", "🌸"],
  rounds: [
    { lanes: [[-5, 1], [-1, 1]], space: 3, held: 1, move: { slide: [5, -5] }, trap: [3, 2] },
    { lanes: [[-5, 2], [-1, 2]], space: 2, move: { turn: 90, at: [0, 0] }, trap: [2, 3] },
    { lanes: [[-4, -3], [-1, 1]], space: 2, move: { flip: "v", at: 0 }, trap: [2, 1], why: "The flip leans both lanes the other way. They still start 2 apart and end 2 apart." },
    { lanes: [[-4, -4], [0, -4]], space: 3, move: { turn: 135, at: [0, 0] }, trap: [4, 3], why: "Both lanes turned by the same amount. Count the tiles between them at each end." },
    { alt: [
      { lanes: [[-4, -5], [-1, -1]], space: 2, move: { turn: 180, at: [0, 0] }, trap: [2, 3] },
      { lanes: [[5, 5], [2, 1]], space: 1, move: { flip: "h", at: 0 }, trap: [2, 1] },
      { lanes: [[1, 5], [-3, 5]], space: 3, move: { turn: -135, at: [0, 0] }, trap: [3, 2] }
    ] }
  ],
}));
