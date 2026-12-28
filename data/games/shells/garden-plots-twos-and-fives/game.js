// Garden Plots: Twos and Fives. Skill 3.OA.C.7-1.
// The 2s and 5s facts as skip counting: every bed has 2 or 5 rows or 2 or 5 in a row, so the child counts by twos or fives and buys that many seeds in tens and ones.
// The known slip: adding the two numbers instead of counting equal rows
Sidekick.game(Sidekick.shell({
  shell: "garden",
  title: "Garden Plots: Twos and Fives",
  emoji: "🌷",
  premise: "Rows of 2 and rows of 5. Count by twos or by fives, then send the bunnies out to sow.",
  outro: "Count by twos or by fives, once for every row.",
  hint: "Count one row. Then count by that number, once for every row.",
  tag: "adds_the_two_numbers",
  rounds: [
    { seeds: [2, 5], trap: 7 },
    { seeds: [5, 2], trap: 7 },
    { seeds: [4, 5], trap: 9 },
    { seeds: [5, 7], trap: 12 },
    { alt: [{ seeds: [5, 6], trap: 11 }, { seeds: [2, 8], trap: 10 }, { seeds: [5, 9], trap: 14 }, { seeds: [6, 5], trap: 11 }, { seeds: [2, 9], trap: 11 }] }
  ],
}));
