// Frog Hops: Fill the Blank. Skill 3.OA.A.4-2.
// The unknown in a division equation: the question is written as 12 ÷ 4 = ? or 15 ÷ ? = 3 and the frog finds the missing number by jumping, so the child sees that the blank is either the number of equal jumps or the size of each.
// The known slip: putting one of the numbers shown into the blank
Sidekick.game(Sidekick.shell({
  shell: "frog",
  title: "Frog Hops: Fill the Blank",
  emoji: "🐸",
  premise: "A division with a hole in it. The frog can find the missing number by jumping.",
  outro: "Division asks: how many equal jumps, or how big is each jump?",
  hint: "Try a number. Watch where the last jump lands. Is it on the bug?",
  tag: "divides_the_two_numbers_shown",
  rounds: [
    { fly: 12, jump: 4, trap: 4, ask: "12 ÷ 4 = ?  How many jumps of 4 reach pad 12?" },
    { fly: 15, hops: 3, trap: 3, ask: "15 ÷ ? = 3  Three jumps reach pad 15. How big is each?" },
    { fly: 24, jump: 8, trap: 8, ask: "24 ÷ 8 = ?  How many jumps of 8?" },
    { fly: 30, hops: 5, trap: 5, ask: "30 ÷ ? = 5  Five jumps. How big is each?" },
    { alt: [{ fly: 28, hops: 4, trap: 4, ask: "28 ÷ ? = 4" }, { fly: 32, jump: 8, trap: 8, ask: "32 ÷ 8 = ?" }, { fly: 27, hops: 3, trap: 3, ask: "27 ÷ ? = 3" }, { fly: 36, jump: 6, trap: 4, ask: "36 ÷ 6 = ?" }, { fly: 40, hops: 5, trap: 5, ask: "40 ÷ ? = 5" }] }
  ],
}));
