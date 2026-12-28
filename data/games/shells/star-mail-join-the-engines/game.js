// Star Mail: Join the Engines. Skill 8.EE.A.4-1. Multiplying and dividing in scientific notation.
// The known slip: adding the first factors.
Sidekick.game(Sidekick.shell({
  shell: "starmail",
  title: "Star Mail: Join the Engines",
  emoji: "🔥",
  premise: "Two ships become one. Multiply the cargo, join the engines, and launch.",
  outro: "Multiply the front numbers and add the engines. To divide, share the front and take engines away.",
  hint: "The cargo multiplies or divides. Only the engines add or go back.",
  tag: "adds_first_factors",
  rounds: [
    { kind: "join", a: [3, 4], b: [2, 5] },
    { kind: "share", a: [8, 7], b: [2, 3] },
    { kind: "join", a: [2, -2], b: [4, 7], hard: true },
    { kind: "join", a: [5, 3], b: [4, 4], hard: true },
    { alt: [{ kind: "share", a: [9, 8], b: [3, 2] }, { kind: "join", a: [4, 6], b: [2, 3] }, { kind: "share", a: [6, 2], b: [3, 4] }] }
  ],
}));
