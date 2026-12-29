// Back in Place: Slide by the Rule. Skill 8.G.A.3-1.
// A translation as a rule on the coordinates: "x + 3, y − 2" means 3 right and 2 down, and the child slides the toy there with the outline hidden.
// The known slip: changing the wrong coordinate, so the x number moves it up or down and the y number moves it sideways
Sidekick.game(Sidekick.shell({
  shell: "toys",
  title: "Back in Place: Slide by the Rule",
  emoji: "🧸",
  premise: "The toys came alive! Someone is coming. Slide each toy to its place by the rule.",
  outro: "x moves it left and right. y moves it up and down.",
  hint: "Read the x part first: which way, how many? Then the y part.",
  tag: "changes_the_wrong_coordinate",
  rounds: [
    { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [1, 0], moves: ["R3", "D2"], trap: ["R2", "D3"], rule: true },
    { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [5, 3], moves: ["L4", "U2"], trap: ["L2", "U4"], rule: true },
    { shape: [[1, 0], [0, 1], [1, 1], [2, 1]], at: [0, 3], moves: ["R4", "U3"], trap: ["R3", "U4"], rule: true },
    { shape: [[0, 0], [1, 0], [1, 1]], at: [6, 0], moves: ["L5", "D3"], trap: ["L3", "D5"], rule: true },
    { alt: [{ shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [0, 2], moves: ["R5", "U2"], trap: ["R2", "U5"], rule: true }, { shape: [[1, 0], [0, 1], [1, 1], [2, 1]], at: [5, 0], moves: ["L3", "D4"], trap: ["L4", "D3"], rule: true }, { shape: [[0, 0], [1, 0], [1, 1], [2, 1]], at: [1, 4], moves: ["R4", "U3"], trap: ["R3", "U4"], rule: true }, { shape: [[0, 0], [0, 1], [0, 2], [1, 2]], at: [6, 1], moves: ["L6", "D2"], trap: ["L2", "D6"], rule: true }] }
  ],
}));
