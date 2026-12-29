// Museum Heist: Brackets First. Skill 5.OA.A.1-2.
// Grouping symbols as a glass case in the hall: the beam inside the brackets goes out first, and a beam outside them breaks the glass and changes the number.
// The known slip: working left to right and ignoring the brackets, so 2 × (3 + 4) comes out as 10
Sidekick.game(Sidekick.shell({
  shell: "heist",
  title: "Museum Heist: Brackets First",
  emoji: "🦖",
  premise: "Sneak the dinosaur's bones BACK in! Brackets are a glass case. What is inside goes first.",
  hall: "bones",
  outro: "What is inside the brackets goes first.",
  hint: "Find the glass case. The beam inside the brackets goes out first.",
  tag: "ignores_grouping",
  rounds: [
    { expr: [2, "×", "(", 3, "+", 4, ")"], trap: [1, 2] },
    { expr: [20, "−", "(", 6, "+", 4, ")"], trap: [1, 2] },
    { expr: [24, "÷", "(", 2, "+", 4, ")"], trap: [1, 2] },
    { expr: [2, "×", "(", 3, "+", 4, ")", "−", 5], trap: [1, 2, 3] },
    { alt: [{ expr: [30, "−", "(", 4, "+", 6, ")", "×", 2], trap: [1, 2, 3] }, { expr: [4, "+", "(", 10, "−", 4, ")", "÷", 2], trap: [1, 2, 3] }, { expr: [3, "×", "(", 2, "+", 6, ")", "−", 4], trap: [1, 2, 3] }, { expr: [40, "−", "(", 3, "+", 5, ")", "×", 4], trap: [1, 2, 3] }] }
  ],
}));
