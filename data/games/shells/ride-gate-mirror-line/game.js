// Ride Gate: Mirror Line. Skill 7.EE.B.4-3. Solve px + q > r and turn the sign after a negative.
// The known slip: −2x > 8 becomes x > −4. The flags land at −5 and −4, and −5 > −4 is not true.
Sidekick.game(Sidekick.shell({
  shell: "ridegate",
  title: "Ride Gate: Mirror Line",
  emoji: "🪞",
  time: "rose",
  premise: "Get x alone, but watch the mirror at zero. Some moves swap the two sides.",
  outro: "Times or divided by a negative flips the order. Then the sign has to turn.",
  hint: "Undo the plus or minus first. Then the number in front of x.",
  tag: "forgets_to_turn_the_sign",
  rounds: [
    { solve: "5x − 4 ≤ 21", at: 4, story: "5 rides, minus a coupon of 4, cost at most 21 coins. How much is one ride?", do: ["+ 4", "÷ 5"], cards: ["+ 4", "÷ 5", "− 4", "÷ −5"], hint: "Add 4 to both sides. Then divide by 5." },
    { solve: "−2x + 3 > 11", at: -5, do: ["− 3", "÷ −2"], cards: ["÷ −2", "+ 3", "− 3", "÷ 2"], hint: "Take away 3. Then divide by −2 and watch the flags." },
    { solve: "−3x ≤ 12", at: -2, do: ["÷ −3"], cards: ["+ 3", "÷ −3", "÷ 3", "− 12"], hint: "One move is enough. Is it a negative one?" },
    { solve: "4 − x < 9", at: -3, do: ["− 4", "÷ −1"], cards: ["− 4", "÷ −1", "+ 4", "− 9"], hint: "−x is −1 times x." },
    { alt: [
      { solve: "−4x + 2 ≥ 18", at: -5, do: ["− 2", "÷ −4"], cards: ["÷ 4", "− 2", "÷ −4", "+ 2"] },
      { solve: "3x − 6 < −15", at: -5, do: ["+ 6", "÷ 3"], cards: ["÷ −3", "+ 6", "− 6", "÷ 3"] },
      { solve: "−5x − 5 < 20", at: -3, do: ["+ 5", "÷ −5"], cards: ["+ 5", "÷ 5", "÷ −5", "− 5"] }
    ] }
  ],
}));
