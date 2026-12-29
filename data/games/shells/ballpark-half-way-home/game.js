// Ballpark: Half Way Home. Skill 5.NF.A.2-2. Halves are the bases that check a fraction sum.
// The known slip: 1/2 + 1/3 = 2/5.
Sidekick.game(Sidekick.shell({
  shell: "ballpark",
  title: "Ballpark: Half Way Home",
  emoji: "🏆",
  premise: "Lay two fraction bats end to end. Does Lou get it right this time?",
  outro: "Use the halves as bases. A sum is always more than its longest part.",
  hint: "Which base does the first bat reach? The second goes past it.",
  tag: "adds_tops_and_bottoms",
  time: "sunset",
  rounds: [
    { kind: "thirds", a: [1, 2], b: [1, 3], claim: [2, 5], near: false },
    { kind: "thirds", a: [7, 8], b: [5, 6], claim: [12, 14], near: false },
    { kind: "thirds", a: [1, 4], b: [1, 8], claim: [3, 8], near: true },
    { kind: "thirds", a: [3, 4], b: [2, 3], claim: [5, 7], near: false },
    { alt: [
      { kind: "thirds", a: [5, 8], b: [1, 6], claim: [6, 14], near: false },
      { kind: "thirds", a: [1, 2], b: [4, 5], claim: [13, 10], near: true },
      { kind: "thirds", a: [9, 10], b: [3, 4], claim: [12, 14], near: false },
    ] },
  ],
}));
