// Wand Shop: Count the Change. Skill 6.NS.B.3-1.
// Subtracting a decimal from a whole number as change: the child counts out what is left of 5 after paying 2.35 with coins worth 1, 0.1 and 0.01.
// The known slip: putting the whole number under the last digit, so 5 - 2.35 is worked as 2.35 - 0.05
Sidekick.game(Sidekick.shell({
  shell: "wand",
  title: "Wand Shop: Count the Change",
  emoji: "🪄",
  premise: "You paid with big gold coins. Count out the change the shopkeeper owes you.",
  outro: "A whole number has a hidden point at its end: 5 is 5.00.",
  hint: "Write 5 as 5.00 first. Then take away place by place.",
  tag: "misaligns_decimal_points",
  rounds: [
    { buy: [1.2], paid: 3, trap: 1.17 },
    { buy: [2.35], paid: 5, trap: 2.3 },
    { buy: [1.75], paid: 4, trap: 1.71 },
    { buy: [0.45], paid: 2, trap: 0.43 },
    { alt: [{ buy: [3.4], paid: 6, trap: 3.34 }, { buy: [1.15], paid: 5, trap: 1.1 }, { buy: [0.85], paid: 3, trap: 0.82 }, { buy: [2.6], paid: 4, trap: 2.56 }] }
  ],
}));
