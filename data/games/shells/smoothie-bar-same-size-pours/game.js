// Smoothie Bar: Same Size Pours. Skill 4.NF.B.3-1.
// Adding fractions with the same bottom number: two glasses are poured into one, and the child hangs a swimmer where the top will be.
// Adding the bottom numbers too (1/5 + 2/5 = 3/10) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "smoothie",
  title: "Smoothie Bar: Same Size Pours",
  emoji: "🥤",
  premise: "Two pours go in one glass. How full will it be? Hang the swimmer right at the top!",
  outro: "Same size pieces. Just count how many.",
  hint: "The pieces are the same size. How many pieces in all?",
  tag: "adds_the_bottom_numbers",
  rounds: [
    { add: [[1, 5], [2, 5]], trap: [10, 3] },
    { add: [[1, 4], [2, 4]], trap: [8, 3] },
    { add: [[2, 6], [3, 6]], trap: [12, 5] },
    { add: [[2, 5], [2, 5]], trap: [10, 4] },
    { alt: [{ add: [[1, 6], [4, 6]], trap: [12, 5] }, { add: [[3, 5], [1, 5]], trap: [10, 4] }, { add: [[1, 4], [1, 4]], trap: [8, 2] }, { add: [[1, 3], [1, 3]], trap: [6, 2] }] },
  ],
}));
