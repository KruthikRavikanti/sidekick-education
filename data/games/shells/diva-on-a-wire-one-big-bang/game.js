// Diva on a Wire: One Big Bang. Skill 8.EE.C.8-3. Solve systems by substitution and elimination.
// The slip: finding values that work in one equation and forgetting the other.
Sidekick.game(Sidekick.shell({
  shell: "divawire",
  title: "Diva on a Wire: One Big Bang",
  emoji: "🥁",
  premise: "Lars the rubber drummer has two things to hit and only one bang. Find the x and y that fit both rules.",
  outro: "A pair solves the system only if both equations are true. Always check it in both.",
  hint: "Find x first. Add the rules so y cancels, or put one rule into the other.",
  tag: "works_in_one_equation",
  rounds: [
    { kind: "bang", sum: 9, diff: 3, from: [2, 1], hint: "His arms reach 9 on one side and 3 on the other. He sits halfway." },
    { kind: "bang", sum: 9, rule: [2, 0], from: [1, 4], hint: "Pull 2x onto his arm. Then x + 2x has to be 9." },
    { kind: "bang", sum: 11, diff: 5, dark: true, from: [4, 2], hint: "Add both rules. The y cancels, and 2x is left." },
    { kind: "bang", sum: 13, rule: [1, 3], dark: true, from: [2, 1], hint: "Put x + 3 in for y. Then find x." },
    { alt: [
      { kind: "bang", sum: 10, diff: -2, dark: true, from: [7, 1] },
      { kind: "bang", sum: 12, rule: [3, 0], dark: true, from: [5, 2] },
      { kind: "bang", sum: 12, rule: [1, -2], dark: true, from: [3, 4] }] }
  ],
  spares: [
    { kind: "bang", sum: 12, diff: 4, from: [5, 2] },
    { kind: "bang", sum: 8, diff: 2, from: [1, 3] },
    { kind: "bang", sum: 12, rule: [2, 0], from: [1, 4] },
    { kind: "bang", sum: 8, rule: [3, 0], from: [4, 2] },
    { kind: "bang", sum: 14, diff: 6, dark: true, from: [3, 2] },
    { kind: "bang", sum: 13, diff: 3, dark: true, from: [3, 1] },
    { kind: "bang", sum: 11, rule: [1, 1], dark: true, from: [2, 1] },
    { kind: "bang", sum: 15, rule: [1, 5], dark: true, from: [3, 2] }
  ],
}));
