// Agent ID Lab: No Empty Windows. Skill GA-3-NR.1.1-1. An empty place still needs its 0.
// The known slip: writing 3,045 as 345.
Sidekick.game(Sidekick.shell({
  shell: "agentcards",
  title: "Agent ID Lab: No Empty Windows",
  emoji: "🔦",
  premise: "Light is leaking out of the lab! Cover every window with a digit.",
  outro: "A 0 keeps the place. 3,045 is not 345.",
  hint: "No hundreds? That window still needs a digit. Use 0.",
  tag: "leaves_out_zeros",
  glass: "#ffe9b0",
  crew: 3,
  rounds: [
    { kind: "plug", make: 3045, tiles: [4, 3, 0, 5], trap: [3, null, 4, 5], from: "words" },
    { kind: "plug", make: 6208, tiles: [8, 0, 6, 2, 0], trap: [6, 2, null, 8], from: "parts" },
    { kind: "pull", split: 4070, trap: [0, 0] },
    { kind: "plug", make: 9003, tiles: [3, 0, 9, 0, 1], trap: [9, null, null, 3], from: "words" },
    { alt: [
      { kind: "plug", make: 2060, tiles: [6, 0, 2, 0, 1], trap: [2, null, 6, 0], from: "words" },
      { kind: "plug", make: 7105, tiles: [0, 5, 1, 7, 0], trap: [7, 1, null, 5], from: "parts" },
      { kind: "plug", make: 5080, tiles: [8, 0, 0, 5, 1], trap: [5, null, 8, 0], from: "words" },
    ] },
  ],
}));
