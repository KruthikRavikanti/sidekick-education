// Rivals: Rope and Fold. Skill 6.SP.B.5-3. Find the mean and the MAD, and the median and the IQR, with your hands.
// The known slip: taking the middle of a line that is not in order.
Sidekick.game(Sidekick.shell({
  shell: "rivals",
  title: "Rivals: Rope and Fold",
  emoji: "🪢",
  premise: "How spread out is a team? Measure it with ropes, or line everybody up and fold the team in half.",
  outro: "MAD: share all the distances equally. IQR: line up, then measure the middle half.",
  hints: ["At the mean, the ropes on both sides pull the same.", "Line up first. Then leave out 2 players on each side."],
  tag: "median_without_ordering",
  rounds: [
    { kind: "rope", topic: "Goals", v: [2, 4, 6, 12], line: [0, 14, 2], only: "mean", tag: "midrange_for_mean", hint: "Which way does the pole lean? Slide it over there." },
    { kind: "rope", topic: "Laps", v: [2, 5, 6, 8, 9], line: [0, 12, 2], tag: "longest_distance_only" },
    { kind: "fold", topic: "Quiz points", v: [9, 4, 14, 6, 8, 16, 12, 10], lined: true, teach: 1, tag: "middle_half_too_wide", hint: "Leave out 2 players on each side." },
    { kind: "fold", topic: "Minutes to school", v: [30, 12, 25, 18, 40, 22, 20, 34], teach: 1, hint: "Line up first. Then leave out 2 players on each side." },
    { alt: [
      { kind: "fold", topic: "Jumps", v: [21, 15, 30, 11, 19, 27, 9, 25] },
      { kind: "rope", topic: "Points", v: [3, 7, 8, 10], line: [0, 12, 2], tag: "longest_distance_only" },
      { kind: "fold", topic: "Pages", v: [18, 6, 10, 26, 14, 8, 22, 20] }
    ] }
  ],
}));
