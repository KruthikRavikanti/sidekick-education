// Flamingo Taxi: Near Is Good Enough. Skill 3.OA.D.8-3. 198 + 305 is about 500, so 503 could be right and 803 can not.
// The slip: the answer has to BE the guess. 503 is sent home because it is not 500.
Sidekick.game(Sidekick.shell({
  shell: "flamingotaxi", sky: "evening",
  title: "Flamingo Taxi: Near Is Good Enough",
  emoji: "🐸",
  premise: "Guess with easy numbers. Then seat a frog in every taxi that will only wobble.",
  outro: "A guess does not have to be the answer. If the answer is near the guess, it could be right.",
  hint: "Make the numbers easy first. Then ask: is this one near, or far away?",
  tag: "answer_must_match_the_estimate",
  rounds: [
    { kind: "about", sum: "198 + 305", easy: "200 + 300", about: 500, step: 100, max: 1000, claims: [803, 503, 500], ask: "198 red and 305 blue fish. How many fish? Who could be right?" },
    { kind: "about", sum: "602 − 198", easy: "600 − 200", about: 400, step: 100, max: 1000, claims: [400, 404, 800], ask: "602 pages. Lea read 198. How many are left? Who could be right?" },
    { kind: "about", sum: "4 × 29", easy: "4 × 30", about: 120, step: 20, max: 200, claims: [33, 120, 116], ask: "4 bags of 29 marbles. How many marbles? Who could be right?" },
    { kind: "about", sum: "5 × 19 + 48", easy: "5 × 20 + 50", about: 150, step: 50, max: 300, claims: [143, 245, 72], ask: "5 packs of 19 cards and 48 more. Who could be right?" },
    { alt: [
      { kind: "about", sum: "3 × 98 + 305", easy: "3 × 100 + 300", about: 600, step: 100, max: 1000, claims: [599, 406, 600], ask: "3 jars of 98 beads and 305 more. Who could be right?" },
      { kind: "about", sum: "907 − 2 × 98", easy: "900 − 2 × 100", about: 700, step: 100, max: 1000, claims: [711, 809, 700], ask: "907 stamps. Ben gives away 2 packs of 98. Who could be right?" },
      { kind: "about", sum: "6 × 49 − 95", easy: "6 × 50 − 100", about: 200, step: 100, max: 1000, claims: [389, 199, 200], ask: "6 boxes of 49 eggs. 95 eggs break. Who could be right?" }
    ] }
  ],
  spares: [
    { kind: "about", sum: "196 + 608", easy: "200 + 600", about: 800, step: 100, max: 1000, claims: [804, 412, 800], ask: "196 kids and 608 grown-ups. How many people? Who could be right?" },
    { kind: "about", sum: "903 − 595", easy: "900 − 600", about: 300, step: 100, max: 1000, claims: [308, 300, 698], ask: "903 seats. 595 are taken. How many are free? Who could be right?" },
    { kind: "about", sum: "5 × 48", easy: "5 × 50", about: 250, step: 50, max: 400, claims: [53, 250, 240], ask: "5 trees with 48 pears. How many pears? Who could be right?" },
    { kind: "about", sum: "4 × 51 + 148", easy: "4 × 50 + 150", about: 350, step: 50, max: 500, claims: [203, 352, 485], ask: "4 rolls of 51 stickers and 148 more. Who could be right?" }
  ]
}));
