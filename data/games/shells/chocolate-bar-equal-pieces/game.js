// Chocolate Bar: Equal Pieces. Skill 3.NF.A.1-1.
// A unit fraction is one of b equal parts: every order is for one piece (1/2, 1/4, 1/3, 1/6), so all the work is cutting the bar into the right number of equal rows before handing one over.
// The known slip: cutting a number of pieces that does not match the bottom number
Sidekick.game(Sidekick.shell({
  shell: "choco",
  title: "Chocolate Bar: Equal Pieces",
  emoji: "🍫",
  premise: "A friend wants ONE fair piece. Cut the bar into equal pieces first.",
  outro: "One piece out of 4 equal pieces is one fourth.",
  hint: "Look at the bottom number. Cut that many equal rows. Then hand over one.",
  tag: "counts_unequal_parts",
  rounds: [
    { of: [[1, 2]], trap: [3, 1] },
    { of: [[1, 4]], trap: [2, 1] },
    { of: [[1, 3]], trap: [2, 1] },
    { of: [[1, 6]], trap: [5, 1] },
    { alt: [{ of: [[1, 5]], trap: [4, 1] }, { of: [[1, 4]], trap: [3, 1] }, { of: [[1, 6]], trap: [3, 1] }, { of: [[1, 3]], trap: [4, 1] }, { of: [[1, 5]], trap: [6, 1] }] }
  ],
}));
