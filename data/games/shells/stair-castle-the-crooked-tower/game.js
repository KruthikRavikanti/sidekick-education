// Stair Castle: The Crooked Tower. Skill GA-2-PAR.4.1-2. A rule has to fit every step, not only the last one.
// The known slip: reading the rule from the last step alone.
Sidekick.game(Sidekick.shell({
  shell: "staircastle",
  title: "Stair Castle: The Crooked Tower",
  emoji: "🔧",
  premise: "Oh no, one tower is crooked! Say the rule with the flag, then fix the tower that breaks it.",
  outro: "A rule is true for every step. Add 4 each time.",
  hint: "Which step shows up the most? That is the rule. Now find the one that breaks it.",
  tag: "last_step_only",
  sky: "gold",
  rounds: [
    { fix: [2, 5, 8, 11, 14], bad: [3, 12] },
    { fix: [3, 7, 11, 15, 19], bad: [2, 10] },
    { fix: [20, 17, 14, 11, 8], bad: [3, 12] },
    { fix: [5, 10, 15, 20, 25], bad: [2, 14] },
    { alt: [{ fix: [24, 20, 16, 12, 8], bad: [3, 13] }, { fix: [4, 10, 16, 22, 28], bad: [2, 15] }, { fix: [18, 16, 14, 12, 10], bad: [3, 13] }] }
  ],
}));
