// Hedgehog Roll: Three Patches. Skill 1.OA.A.2-1. Draw a path through three berry patches that add up to the goal.
// The known slip: adding only two of the three numbers.
Sidekick.game(Sidekick.shell({
  shell: "hedgehog",
  title: "Hedgehog Roll: Three Patches",
  emoji: "🦔",
  premise: "Draw a path through the berries. Prickles rolls along and they all stick!",
  outro: "Add all three. A pair that makes ten helps.",
  hint: "Add two patches first. Then the third one.",
  tag: "adds_only_two",
  season: "summer",
  rounds: [
    { goal: 13, patches: [4, 6, 3, 8, 5, 7], way: [4, 6, 3], trap: [8, 5, 7], food: "cake" },
    { goal: 15, patches: [5, 2, 8, 9, 6, 3], way: [5, 2, 8], trap: [9, 6, 3], food: "pie" },
    { goal: 18, patches: [7, 3, 8, 9, 9, 1], way: [7, 3, 8], trap: [9, 9, 1], food: "cupcakes" },
    { goal: 12, patches: [1, 9, 2, 5, 7, 4], way: [1, 9, 2], trap: [5, 7, 4], food: "jam" },
    { alt: [
      { goal: 14, patches: [6, 4, 4, 8, 6, 3], way: [6, 4, 4], trap: [8, 6, 3], food: "cake" },
      { goal: 16, patches: [2, 8, 6, 9, 7, 4], way: [2, 8, 6], trap: [9, 7, 4], food: "pie" },
      { goal: 17, patches: [5, 5, 7, 9, 8, 1], way: [5, 5, 7], trap: [9, 8, 1], food: "cupcakes" },
    ] },
  ],
}));
