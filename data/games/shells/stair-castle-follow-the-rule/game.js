// Stair Castle: Follow the Rule. Skill 4.OA.C.5-1. The rule works on the tower before, every time.
// The known slip: 7, 8, 9, 10. The rule is used once and then it is counting by ones.
Sidekick.game(Sidekick.shell({
  shell: "staircastle",
  title: "Stair Castle: Follow the Rule",
  emoji: "📜",
  premise: "The rule hangs over the castle. Use it on the last tower, again and again. Watch × go wild!",
  outro: "Always use the rule on the last number.",
  hint: "Look at the tower you just built. Use the whole rule on that one.",
  tag: "rule_used_once",
  sky: "dusk",
  rounds: [
    { rule: "+4", start: 3, n: 3 },
    { rule: "x3", start: 2, n: 3, hint: "× 3 means three copies of the last tower. Stack them up!" },
    { rule: "-3", start: 20, n: 4 },
    { rule: "x2", start: 1, n: 5, hint: "× 2 means two copies of the last tower." },
    { alt: [{ rule: "+6", start: 5, n: 4 }, { rule: "x2", start: 3, n: 4 }, { rule: "x3", start: 1, n: 3 }] }
  ],
}));
