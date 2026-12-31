// Echo Cave: Bats in Bed. Skill 4.OA.A.2-2. "How many times as many" asks how often the small group fits. That is dividing.
// The known slip: taking away for "how many times as many" (28 and 7: 21).
Sidekick.game(Sidekick.shell({
  shell: "echocave",
  cave: "blue",
  title: "Echo Cave: Bats in Bed",
  emoji: "🌙",
  premise: "Bedtime in the cave! Hang beds for whole groups, or hooks for single bats. What does the story ask?",
  outro: "How many times as many? Count whole groups. That is dividing.",
  hint: "Does the story ask about whole groups, or about single bats?",
  tag: "wrong_math_for_the_story",
  rounds: [
    { kind: "beds", small: 5, big: 15, ask: "Luna has 5 bats. Bruno has 15. He has how many times as many?" },
    { kind: "hooks", small: 5, big: 15, ask: "Luna has 5 bats. Bruno has 15. How many more does he have?" },
    { kind: "beds", small: 9, big: 45, ask: "Luna has 9 bats, Bruno has 45. For each one of hers, he has how many?" },
    { kind: "hooks", small: 8, big: 24, ask: "Luna has 8 bats, Bruno 24. How many must she find to match?" },
    { alt: [
      { kind: "beds", small: 7, big: 56, ask: "Luna has 7 bats. Bruno has 56. He has how many times as many?" },
      { kind: "beds", small: 6, big: 42, ask: "Bruno has 42 bats, Luna has 6. His group is how many times as big?" },
      { kind: "beds", small: 8, big: 48, ask: "Luna has 8 bats. Bruno has 48. He has how many times as many?" }
    ] }
  ],
  spares: [
    { kind: "beds", small: 6, big: 36, ask: "Luna has 6 bats. Bruno has 36. He has how many times as many?" },
    { kind: "beds", small: 9, big: 18, ask: "Bruno has 18 bats, Luna has 9. His group is how many times as big?" },
    { kind: "hooks", small: 7, big: 21, ask: "Luna has 7 bats. Bruno has 21. How many more does he have?" },
    { kind: "hooks", small: 6, big: 24, ask: "Luna has 6 bats, Bruno 24. How many must she find to match?" }
  ],
}));
