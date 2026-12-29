// Ballpark: Loud Lou. Skill 3.OA.D.8-3. An estimate tells you fast if an answer can be true.
// The known slip: 198 + 305 = 800 looks fine.
Sidekick.game(Sidekick.shell({
  shell: "ballpark",
  title: "Ballpark: Loud Lou",
  emoji: "🦜",
  premise: "Fog is on the field and Lou yells answers all day. Is he right?",
  outro: "Make a quick estimate. Then you can tell if an answer fits.",
  hint: "Which bat is closest to each number? Lay them end to end.",
  tag: "never_checks_the_answer",
  time: "day",
  rounds: [
    { kind: "bats", sum: "198 fans, then 305 more.", terms: ["198", "+ 305"], want: [200, 300], rack: [100, 300, 200, 400], exact: 503, claim: 800, max: 1000 },
    { kind: "bats", sum: "4 packs of 6 cards, minus 5.", terms: ["4 × 6", "− 5"], sign: [1, -1], want: [24, 5], rack: [10, 5, 24, 46], exact: 19, claim: 19, max: 50, near: true },
    { kind: "bats", sum: "3 bags of 19 nuts, plus 11.", terms: ["3 × 19", "+ 11"], want: [60, 10], rack: [30, 10, 100, 60], exact: 68, claim: 170, max: 200 },
    { kind: "bats", sum: "602 balls, and 298 rolled away.", terms: ["602", "− 298"], sign: [1, -1], want: [600, 300], rack: [500, 200, 600, 300], exact: 304, claim: 304, max: 1000, near: true },
    { alt: [
      { kind: "bats", sum: "412 frogs and 289 toads.", terms: ["412", "+ 289"], want: [400, 300], rack: [200, 400, 500, 300], exact: 701, claim: 1101, max: 1200 },
      { kind: "bats", sum: "5 bags of 8, minus 12.", terms: ["5 × 8", "− 12"], sign: [1, -1], want: [40, 10], rack: [13, 40, 20, 10], exact: 28, claim: 28, max: 50, near: true },
      { kind: "bats", sum: "4 boxes of 21, plus 19.", terms: ["4 × 21", "+ 19"], want: [80, 20], rack: [40, 20, 60, 80], exact: 103, claim: 325, max: 400 },
    ] },
  ],
}));
