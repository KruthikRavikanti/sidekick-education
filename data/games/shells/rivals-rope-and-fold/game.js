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
    { kind: "rope", topic: "Goals", ask: "Goals: 2, 4, 6, 12. How far is a typical player from the mean? That is the MAD.", v: [2, 4, 6, 12], line: [0, 14, 2], tag: "longest_distance_only" },
    { kind: "fold", topic: "Quiz points", ask: "How spread out are these quiz points? Box the middle 4 of 8 players.", v: [9, 4, 14, 6, 8, 16, 12, 10] },
    { kind: "rope", topic: "Laps", ask: "Laps: 2, 5, 6, 8, 9. How far is a typical runner from the mean? Find the MAD.", v: [2, 5, 6, 8, 9], line: [0, 12, 2], tag: "longest_distance_only" },
    { kind: "fold", topic: "Minutes", ask: "Some are fast, some are late. How wide is the middle half? Box it.", v: [30, 12, 25, 18, 40, 22, 20, 34] },
    { alt: [
      { kind: "fold", topic: "Jumps", ask: "The coach wants the middle half of the jumps, nobody else. Box it.", v: [21, 15, 30, 11, 19, 27, 9, 25] },
      { kind: "rope", topic: "Points", ask: "Points: 3, 7, 8, 10. How far is a typical player from the mean? Find the MAD.", v: [3, 7, 8, 10], line: [0, 12, 2], tag: "longest_distance_only" },
      { kind: "fold", topic: "Pages", ask: "Who are the middle readers? Box the middle half and see how wide it is.", v: [18, 6, 10, 26, 14, 8, 22, 20] }
    ] }
  ],
}));
