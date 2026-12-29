// Seal Show: Number Family. Skill 1.OA.B.4-2. The four facts of one family, to check answers.
// The known slip: the wrong whole, 13 + 6 = 7 or 7 - 6 = 13.
Sidekick.game(Sidekick.shell({
  shell: "sealshow",
  title: "Seal Show: Number Family",
  emoji: "🧮",
  premise: "Three numbers, one family. Find the whole and its two parts, and four facts light up!",
  outro: "Two parts and a whole: four facts for free.",
  hint: "The whole is the longest bar. The two parts together are just as long.",
  tag: "wrong_whole",
  tent: "night",
  rounds: [
    { whole: [3, 5] },
    { whole: [6, 7] },
    { facts: [4, 9] },
    { facts: [8, 6] },
    { alt: [
      { facts: [6, 7] },
      { facts: [9, 7] },
      { facts: [5, 8] }
    ] }
  ],
}));
