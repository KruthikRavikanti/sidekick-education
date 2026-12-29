// Smoothie Bar: Mix Two Sizes. Skill 5.NF.A.1-2.
// Adding fractions with different bottom numbers: the child pulls a cord until the same marks fit both glasses, then hangs a swimmer where the top will be, and pours.
// Adding tops and bottoms (1/2 + 1/3 = 2/5) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "smoothie",
  bar: "evening",
  title: "Smoothie Bar: Mix Two Sizes",
  emoji: "🥤",
  premise: "Two pours of different sizes go in one glass. Find marks that fit both. Keep the swimmer dry!",
  outro: "Different sizes? Find marks that fit both.",
  hint: "Try more marks. Which marks land on the top of both pours?",
  tag: "adds_tops_and_bottoms",
  rounds: [
    { add: [[1, 2], [1, 3]], trap: [5, 2] },
    { add: [[1, 2], [1, 4]], trap: [6, 2] },
    { add: [[1, 3], [1, 6]], trap: [9, 2] },
    { add: [[2, 3], [1, 4]], trap: [7, 3] },
    { alt: [{ add: [[1, 2], [2, 5]], trap: [7, 3] }, { add: [[1, 4], [1, 6]], trap: [10, 2] }, { add: [[1, 3], [1, 4]], trap: [7, 2] }, { add: [[3, 4], [1, 6]], trap: [10, 4] }] },
  ],
}));
