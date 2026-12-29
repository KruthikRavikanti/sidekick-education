// Marching Band: Skinny Street. Skill 4.OA.B.4-3.
// The known slip: odd means prime.
Sidekick.game(Sidekick.shell({
  shell: "marchingband",
  title: "Marching Band: Skinny Street",
  emoji: "🎶",
  time: "fall",
  premise: "Some bands fit in full rows. Some only fit in one long line. Send each one down its street!",
  outro: "Prime means only one long line. 1 is not prime.",
  hint: "Try 2 rows, 3 rows, 5 rows, 7 rows. Are they full?",
  tag: "odd_means_prime",
  rounds: [
    { roads: [9, 5] },
    { roads: [7, 15] },
    { roads: [1, 2] },
    { roads: [13, 21, 1] },
    { alt: [{ roads: [51, 2, 11] }, { roads: [27, 17, 1] }, { roads: [2, 39, 19] }] },
  ],
}));
