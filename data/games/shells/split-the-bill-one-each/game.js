// Split the Bill: One Each. Skill 6.NS.B.2-1. The standard long division algorithm.
// The known slip: leaving out the 0 in the quotient, so 3,264 ÷ 32 becomes 12.
Sidekick.game(Sidekick.shell({
  shell: "splitbill",
  title: "Split the Bill: One Each",
  emoji: "🧾",
  premise: "A long dinner, one bill, far too many people. Deal it out one place at a time.",
  outro: "Every place gets a digit. If nobody gets one there, the digit is 0.",
  hint: "Not enough for everyone in this place? That is a 0 each. Write it, then bring down.",
  tag: "forgets_zero_in_quotient",
  rounds: [
    { deal: [1224, 12], trap: 12 },
    { deal: [6120, 12], trap: 51 },
    { deal: [7548, 12], trap: 62 },
    { deal: [6528, 32], trap: 24 },
    { alt: [{ deal: [3264, 32], trap: 12 }, { deal: [2575, 25], trap: 13 }, { deal: [8680, 28], trap: 31 }] }
  ],
}));
