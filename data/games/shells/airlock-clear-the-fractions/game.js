// Airlock: Clear the Fractions. Skill 8.EE.C.7-4. Multiply every term on both sides, then solve.
// The known slip: clearing only some terms. (2/3)x + 1 = 5 turned into 2x + 1 = 5 gives x = 2, and the sides do not agree.
Sidekick.game(Sidekick.shell({
  shell: "airlock",
  title: "Airlock: Clear the Fractions",
  emoji: "🚀",
  view: "gold",
  premise: "Half cans, thirds, loose decimals. One booster can make them all whole, if everybody gets it.",
  outro: "Multiply every term on both sides by the same number. Then the fractions are gone.",
  hint: "Every term gets the booster. Also the ones that look fine.",
  tag: "clears_some_terms",
  rounds: [
    { solve: "x/2 + 1 = 4", boost: 2, slipOn: [0], do: ["− 2"], slipDo: ["− 1"], cards: ["− 2", "− 1", "÷ 2", "+ 2", "× 4"], hint: "Times 2 for x/2, for 1 and for 4." },
    { solve: "2/3x + 1 = 5", boost: 3, other: 2, slipOn: [0], do: ["− 3", "÷ 2"], slipDo: ["− 1", "÷ 2"], cards: ["÷ 2", "− 1", "− 3", "+ 3", "÷ 3"], hint: "The 3 is under the line. Which booster gets rid of thirds?" },
    { solve: "0.5x + 1.2 = 3.7", boost: 10, other: 2, slipOn: [0], do: ["− 12", "÷ 5"], slipDo: ["− 1.2", "÷ 5"], cards: ["− 1.2", "− 12", "÷ 10", "÷ 5", "+ 12"], hint: "Times 10 moves every decimal point one place." },
    { solve: "x/4 − 1/2 = 3/4", boost: 4, other: 2, slipOn: [0, 2], do: ["+ 2"], slipDo: ["+ 1/2"], cards: ["+ 1/2", "÷ 4", "+ 2", "− 2", "× 4"], hint: "Which number clears quarters and halves at once?" },
    { alt: [
      { solve: "3/4x − 2 = 7", boost: 4, other: 3, slipOn: [0], do: ["+ 8", "÷ 3"], slipDo: ["+ 2", "÷ 3"], cards: ["+ 2", "÷ 3", "+ 8", "÷ 4", "− 8"] },
      { solve: "0.2x + 3 = 4.4", boost: 10, other: 5, slipOn: [0, 2], do: ["− 30", "÷ 2"], slipDo: ["− 3", "÷ 2"], cards: ["− 3", "÷ 10", "÷ 2", "− 30", "+ 30"] },
      { solve: "x/3 + 2 = 5", boost: 3, other: 5, slipOn: [0], do: ["− 6"], slipDo: ["− 2"], cards: ["÷ 3", "− 2", "− 6", "+ 6", "× 3"] }
    ] }
  ],
}));
