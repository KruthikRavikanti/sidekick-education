// Marching Band: The Big Sign. Skill 3.OA.A.1-3.
// The known slip: adds groups and size.
Sidekick.game(Sidekick.shell({
  shell: "marchingband",
  title: "Marching Band: The Big Sign",
  emoji: "🎸",
  time: "night",
  premise: "It is the night show! Spin the big sign until it tells how many mice are in the band.",
  outro: "4 rows of 6 is 4 × 6. The first number counts the groups.",
  hint: "How many groups? How many in each group? Then use ×.",
  tag: "adds_groups_and_size",
  rounds: [
    { sign: [4, 6] },
    { sign: [5, 3], on: "floats" },
    { sign: [3, 8] },
    { sign: [7, 3], on: "floats" },
    { alt: [{ sign: [5, 7] }, { sign: [6, 4], on: "floats" }, { sign: [4, 9] }] },
  ],
}));
