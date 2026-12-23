// Chocolate Bar: A Fair Piece. Skill 3.NF.A.1-2.
// A fraction a/b is a copies of 1/b, played by making a chocolate bar and cutting it into equal rows to share.
// Cutting by the top number, not the bottom number (3/4: three rows, not four), is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "choco",
  title: "Chocolate Bar: A Fair Piece",
  emoji: "🍫",
  premise: "Make your own chocolate! Then cut it up and share.",
  outro: "The bottom number says how many rows. The top number says how many to give.",
  hint: "Look at the bottom number. Cut that many rows.",
  tag: "cuts_by_the_top_number",
  rounds: [
    { of: [[1, 2]], trap: [2, 2] },
    { of: [[2, 3]], trap: [2, 1] },
    { of: [[3, 4]], trap: [3, 2] },
    { of: [[2, 5]], trap: [2, 1] },
    { alt: [{ of: [[3, 5]], trap: [3, 2] }, { of: [[5, 6]], trap: [5, 4] }, { of: [[4, 5]], trap: [4, 3] }, { of: [[1, 4]], trap: [2, 1] }] },
  ],
}));
