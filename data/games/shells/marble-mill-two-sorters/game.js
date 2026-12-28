// Marble Mill: Two Sorters. Skill 5.NF.B.4-2. 2/3 x 4/5: of 15 marbles, 10 go on and 8 of those arrive.
// The known slip: cross-multiplying, 2 x 5 over 3 x 4.
Sidekick.game(Sidekick.shell({
  shell: "marblemill", sky: "plum",
  title: "Marble Mill: Two Sorters",
  emoji: "🔨",
  premise: "One sorter feeds the next one. Build both, pick the cup and let the marbles roll!",
  outro: "Tops times tops, bottoms times bottoms: a part of a part.",
  hint: "Do the first fraction with the first sorter. Then share what is left.",
  tag: "cross_multiplies",
  rounds: [
    { of: [1, 2], by: [3, 4], n: 8, cups: [3, 4, 6], trap: 4 },
    { of: [2, 3], by: [4, 5], n: 15, cups: [6, 8, 10], trap: 10 },
    { of: [3, 4], by: [2, 3], n: 12, cups: [9, 6, 5], trap: 9, hint: "9 marbles go on. What is 2 thirds of 9?" },
    { fill: 4, n: 24, build: [[1, 2], [1, 3]], slip: [[1, 2], [1, 4]], ask: "Owl ordered {1/6} of the 24 marbles. Build the machine!", hint: "Half of 24 go on. You need 4 of those 12." },
    { alt: [{ of: [3, 5], by: [2, 3], n: 15, cups: [6, 9, 10], trap: 9 }, { of: [3, 4], by: [3, 5], n: 20, cups: [15, 9, 12], trap: 15 }, { of: [2, 5], by: [3, 4], n: 20, cups: [8, 5, 6], trap: 8 }] },
  ],
}));
