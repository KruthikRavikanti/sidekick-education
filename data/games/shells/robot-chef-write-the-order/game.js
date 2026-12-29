// Robot Chef: Write the Order. Skill 5.OA.A.2-1. Write an expression for a calculation in words.
// The known slip: 2 × 8 + 7 for twice the sum of 8 and 7.
Sidekick.game(Sidekick.shell({
  shell: "robotchef",
  title: "Robot Chef: Write the Order",
  emoji: "🍽️",
  premise: "Bolt can only read numbers and signs. Turn the guest's words into an order card!",
  outro: "A box shows which part comes first.",
  hints: ["Say the words slowly. Which two numbers belong together first?", "Drag the box around the two numbers that go first."],
  tag: "forgets_parentheses",
  rounds: [
    { kind: "write", words: "twice the sum of 8 and 7", order: "2 × (8 + 7)", trap: "2 × 8 + 7", extra: "−" },
    { kind: "write", words: "subtract 4 from 20, then divide by 2", order: "(20 − 4) ÷ 2", trap: "20 − 4 ÷ 2", extra: "×" },
    { kind: "write", words: "3 times the difference of 9 and 4", order: "3 × (9 − 4)", trap: "3 × 9 − 4", extra: "+" },
    { kind: "write", words: "5 less than 4 times 6", order: "4 × 6 − 5", trap: "4 × (6 − 5)", extra: "÷" },
    { alt: [{ kind: "write", words: "add 10 and 6, then divide by 2", order: "(10 + 6) ÷ 2", trap: "10 + 6 ÷ 2", extra: "×" }, { kind: "write", words: "take the sum of 3 and 5 away from 15", order: "15 − (3 + 5)", trap: "15 − 3 + 5", extra: "×" }, { kind: "write", words: "twice the difference of 12 and 5", order: "2 × (12 − 5)", trap: "2 × 12 − 5", extra: "÷" }] }
  ],
}));
