// Split the Bill: Same Coins. Skill 6.NS.B.3-3. Dividing decimals, including by a decimal divisor.
// The known slip: moving the point in only one number, so 9.6 ÷ 1.2 becomes 0.8.
Sidekick.game(Sidekick.shell({
  shell: "splitbill",
  title: "Split the Bill: Same Coins",
  emoji: "🪙",
  premise: "The gumball machine by the door only takes whole coins. Change your money and the price, then buy.",
  outro: "Move the point the same way in both numbers and the answer stays the same.",
  hint: "Is your money in the same kind of coin as the price?",
  tag: "shifts_only_one_decimal",
  rounds: [
    { swap: [9.6, 1.2] },
    { swap: [0.72, 0.06], what: ["mint", "mints"] },
    { swap: [3, 0.25] },
    { swap: [6.4, 0.4], what: ["mint", "mints"] },
    { alt: [{ swap: [4.8, 0.6] }, { swap: [1.44, 0.12], what: ["mint", "mints"] }, { swap: [2.1, 0.35] }] }
  ],
}));
