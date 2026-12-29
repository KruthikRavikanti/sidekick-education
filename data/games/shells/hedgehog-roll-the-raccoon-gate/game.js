// Hedgehog Roll: The Raccoon Gate. Skill 2.OA.A.1-2. Two steps: berries stick in a patch, and a raccoon takes some.
// The known slip: stopping after the first step.
Sidekick.game(Sidekick.shell({
  shell: "hedgehog",
  title: "Hedgehog Roll: The Raccoon Gate",
  emoji: "🦝",
  premise: "Berries stick to Prickles, but every way home goes past a hungry raccoon!",
  outro: "Two things happen, so there are two steps.",
  hint: "Do the first step. Then do the second step with that number.",
  tag: "stops_after_one_step",
  season: "autumn",
  rounds: [
    { start: 24, goal: 32, patches: [18, 8, 30], takes: [10, 5, 20], way: [18, 10], trap: [8], food: "pie" },
    { start: 50, goal: 43, patches: [13, 3, 25], takes: [20, 7, 10], way: [20, 13], trap: [7], first: "take", food: "jam" },
    { start: 35, goal: 40, patches: [25, 5, 16], takes: [20, 9, 30], way: [25, 20], trap: [5], food: "cake" },
    { start: 42, goal: 51, patches: [19, 9, 30], takes: [10, 15, 2], way: [19, 10], trap: [9], food: "cupcakes" },
    { alt: [
      { start: 28, goal: 36, patches: [20, 8, 15], takes: [12, 6, 9], way: [20, 12], trap: [8], food: "pie" },
      { start: 60, goal: 45, patches: [15, 20, 9], takes: [30, 15, 40], way: [30, 15], trap: [15], first: "take", food: "jam" },
      { start: 33, goal: 44, patches: [17, 11, 30], takes: [6, 9, 20], way: [17, 6], trap: [11], food: "cake" },
    ] },
  ],
}));
