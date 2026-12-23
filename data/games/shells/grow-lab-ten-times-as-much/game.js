// Grow Lab: Ten Times as Much. Skill 4.NBT.A.1-1.
// A digit is worth ten times as much one place to the left: the child slides whole numbers one slot left (ten times as much) or right (a tenth as much) and watches 7 become 70 and 70 become 700.
// The known slip: thinking 700 is 7 more than 70
Sidekick.game(Sidekick.shell({
  shell: "zap",
  title: "Grow Lab: Ten Times as Much",
  emoji: "🧪",
  premise: "The grow ray makes a pet ten times as big. Slide its digits to show the new size.",
  outro: "One place to the left is worth ten times as much.",
  hint: "Ten times as much: every digit slides one slot to the left.",
  tag: "adds_instead_of_ten_times",
  rounds: [
    { start: 7, times: 10, trap: 700 },
    { start: 70, times: 10, trap: 7 },
    { start: 600, divide: 10, trap: 6 },
    { start: 45, times: 10, trap: 4500 },
    { alt: [{ start: 3, times: 100, trap: 30 }, { start: 9000, divide: 100, trap: 900 }, { start: 52, times: 100, trap: 520 }, { start: 8, times: 1000, trap: 80 }, { start: 2500, divide: 100, trap: 250 }] }
  ],
}));
