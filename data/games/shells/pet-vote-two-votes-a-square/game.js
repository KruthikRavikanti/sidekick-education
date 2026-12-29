// Pet Vote: Two Votes a Square. Skill 3.MD.B.3-1.
// Building a scaled bar graph where one square is 2 votes.
// Counting each square as 1 (8 votes drawn 8 squares tall) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "vote",
  title: "Pet Vote: Two Votes a Square",
  emoji: "📊",
  premise: "So many voters! Two of them share a bench, so one square is 2 votes.",
  outro: "Look at the side numbers. One square is 2.",
  hint: "Read the numbers up the side. They count by 2.",
  tag: "counts_each_square_as_one",
  rounds: [
    { votes: [4, 2, 6], scale: 2, trap: [4, 2, 6] },
    { votes: [6, 8, 2], scale: 2, trap: [6, 8, 2] },
    { votes: [8, 4, 10], scale: 2, trap: [8, 4, 10] },
    { votes: [10, 6, 8], scale: 2, trap: [10, 6, 8] },
    { alt: [{ votes: [6, 10, 4], scale: 2, trap: [6, 10, 4] }, { votes: [8, 2, 6], scale: 2, trap: [8, 2, 6] }, { votes: [4, 8, 10], scale: 2, trap: [4, 8, 10] }] },
  ],
}));
