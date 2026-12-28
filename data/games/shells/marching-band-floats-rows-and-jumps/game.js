// Marching Band: Floats, Rows and Jumps. Skill 3.OA.A.1-2.
// The known slip: unequal groups.
Sidekick.game(Sidekick.shell({
  shell: "marchingband",
  title: "Marching Band: Floats, Rows and Jumps",
  emoji: "🎷",
  time: "street",
  premise: "Three ways to show one times fact. Load floats, line up rows, and boing down the street!",
  outro: "Equal groups, equal rows, equal jumps: three pictures of one times fact.",
  hint: "Every group must be the same size.",
  tag: "unequal_groups",
  rounds: [
    { floats: [3, 4], trap: [5, 4, 3] },
    { field: [4, 5], trap: [4, 4], teach: 1 },
    { jumps: [6, 5], trap: [6, 5], teach: 1 },
    { floats: [5, 2], trap: [3, 2, 2, 2, 1] },
    { alt: [{ jumps: [7, 3], trap: [7, 3] }, { floats: [4, 3], trap: [4, 3, 3, 2] }, { jumps: [4, 6], trap: [4, 6] }] },
  ],
}));
