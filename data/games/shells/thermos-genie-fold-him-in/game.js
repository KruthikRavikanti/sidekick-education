// Thermos Genie: Fold Him In. Skill 3.OA.B.6-1. 24 ÷ 6 is the unknown factor in 6 × ? = 24: how many layers of 6 does a genie need who is 24 long?
// The slip: the child takes the 6 away one time and says 18.
Sidekick.game(Sidekick.shell({
  shell: "thermosgenie",
  title: "Thermos Genie: Fold Him In",
  emoji: "🌙",
  premise: "The genie is very long and wants to go to bed. Pull his thermos up until all of him folds in!",
  outro: "24 ÷ 6 asks: 6 times what makes 24? 6 × 4 = 24, so it is 4.",
  hint: "Every ring holds one layer. Think of the times fact on the board.",
  tag: "takes_away_once_to_divide",
  rounds: [
    { kind: "fold", long: 24, wide: 6 },
    { kind: "fold", long: 35, wide: 7 },
    { kind: "fold", long: 18, wide: 2, ask: "18 ÷ 2. He is 18 long, the thermos is 2 wide. How many layers?" },
    { kind: "fold", long: 20, wide: 5, done: true, ask: "20 ÷ 5. Turtle took 5 away and made 15 rings. Mend his thermos!" },
    { alt: [
      { kind: "fold", long: 27, wide: 9, ask: "27 ÷ 9. He is 27 long, the thermos is 9 wide. How many layers?" },
      { kind: "fold", long: 56, wide: 7, ask: "56 ÷ 7. He is 56 long, the thermos is 7 wide. How many layers?" },
      { kind: "fold", long: 42, wide: 6, ask: "42 ÷ 6. He is 42 long, the thermos is 6 wide. How many layers?" }
    ] }
  ],
  spares: [
    { kind: "fold", long: 48, wide: 8, ask: "48 ÷ 8. He is 48 long, the thermos is 8 wide. How many layers?" },
    { kind: "fold", long: 18, wide: 6, done: true, ask: "18 ÷ 6. Turtle took 6 away and made 12 rings. Mend his thermos!" },
    { kind: "fold", long: 12, wide: 4 },
    { kind: "fold", long: 40, wide: 5 },
    { kind: "fold", long: 21, wide: 3 }
  ]
}));
