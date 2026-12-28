// Domino Night: Fair Spaces. Skill 3.OA.A.2-1. Read 24 / 6 as sharing 24 into 6 equal groups.
// The known slip: thinking division is taking away, 24 - 6 = 18.
Sidekick.game(Sidekick.shell({
  shell: "domino",
  title: "Domino Night: Fair Spaces",
  emoji: "🫖",
  sky: "dawn",
  premise: "Pull the row apart like an accordion. The last domino has to reach the end!",
  outro: "24 ÷ 6 can mean: share 24 into 6 equal parts. Each part is 4.",
  hint: "All the spaces are the same. How many inches does each one get?",
  tag: "subtracts_instead_of_sharing",
  rounds: [
    { kind: "share", to: 24, n: 6, trap: 18 },
    { kind: "share", to: 30, n: 5, trap: 25 },
    { kind: "share", to: 56, n: 8, trap: 48 },
    { kind: "share", to: 21, n: 3, trap: 18 },
    { alt: [
      { kind: "share", to: 32, n: 4, trap: 28 },
      { kind: "share", to: 36, n: 9, trap: 27 },
      { kind: "share", to: 42, n: 6, trap: 36 }
    ] }
  ],
}));
