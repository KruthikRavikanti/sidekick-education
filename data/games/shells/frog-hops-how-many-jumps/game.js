// Frog Hops: How Many Jumps?. Skill 3.OA.B.6-1.
// Division as an unknown factor: every jump is a set size and the child sets how many jumps reach the bug, which is 32 ÷ 8 seen as 8 × ? = 32.
// The known slip: answering with the jump size, not the number of jumps
Sidekick.game(Sidekick.shell({
  shell: "frog",
  title: "Frog Hops: How Many Jumps?",
  emoji: "🐢",
  premise: "Every jump is the same size. How many jumps to the bug?",
  outro: "Dividing is finding how many jumps fit.",
  hint: "Count by the jump size until you say the bug's pad. How many counts?",
  tag: "division_unrelated_to_times",
  rounds: [
    { fly: 15, jump: 5, trap: 5 },
    { fly: 18, jump: 6, trap: 6 },
    { fly: 32, jump: 8, trap: 8 },
    { fly: 35, jump: 7, trap: 7 },
    { alt: [{ fly: 24, jump: 6, trap: 6 }, { fly: 36, jump: 9, trap: 9 }, { fly: 40, jump: 8, trap: 8 }, { fly: 21, jump: 3, trap: 3 }, { fly: 28, jump: 7, trap: 7 }] },
  ],
}));
