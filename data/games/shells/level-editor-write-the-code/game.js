// Level Editor: Write the Code. Skill 6.EE.A.2-1. Words become an expression, in the right order.
// The known slip: "5 less than y" written as 5 − y. That platform slides the opposite way.
Sidekick.game(Sidekick.shell({
  shell: "leveleditor",
  title: "Level Editor: Write the Code",
  emoji: "🎮",
  sky: "day",
  premise: "You design the level. Turn words into code, and the platform moves by itself.",
  outro: "5 less than y starts from y. The order of the blocks matters.",
  hint: "Pretend the letter is 10. What would you do with 10?",
  tag: "reversed_order",
  rounds: [
    { code: "y − 5", slip: "5 − y", v: "y", at: [7, 9, 12], words: "5 less than y", tray: "5 y + −", hops: ["y", "− 5"] },
    { code: "4 n + 7", slip: "7 n + 4", v: "n", at: [1, 3, 5], words: "4 times n, plus 7", tray: "7 n 4 + −", hops: ["n", "n", "n", "n", "7"], hint: "The product of 4 and n comes first. Then add 7." },
    { code: "k ÷ 3", slip: "3 ÷ k", v: "k", at: [6, 12, 15], words: "k divided by 3", tray: "3 k × ÷", hops: ["k ÷ 3", "k ÷ 3", "k ÷ 3"], hint: "k gets shared into 3 parts. Start from k." },
    { code: "2 ( x + 3 )", slip: "2 x + 3", v: "x", at: [1, 4, 6], words: "twice the sum of x and 3", tray: "x 2 3 + ( )", hops: ["x + 3", "x + 3"], hint: "Make the sum first. Brackets hold it together. Then double all of it." },
    { alt: [
      { code: "3 t − 9", slip: "9 − 3 t", v: "t", at: [4, 5, 7], words: "9 less than 3 times t", tray: "9 t 3 + −", hops: ["t", "t", "t", "− 9"] },
      { code: "w ÷ 2 + 6", slip: "2 ÷ w + 6", v: "w", at: [4, 8, 12], words: "6 more than w divided by 2", tray: "2 w 6 + − ÷", hops: ["w ÷ 2", "6"] },
      { code: "2 p − 7", slip: "7 − 2 p", v: "p", at: [4, 6, 9], words: "7 fewer than twice p", tray: "7 p 2 + −", hops: ["p", "p", "− 7"] }
    ] }
  ],
}));
