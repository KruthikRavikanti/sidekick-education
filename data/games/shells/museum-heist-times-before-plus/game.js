// Museum Heist: Times Before Plus. Skill 6.EE.A.2-4.
// Order of operations as a hall of laser beams: pulling the crew down to a sign does that operation, two numbers become one, and the sleepy vault opens only for the true value.
// The known slip: working left to right, so 2 + 3 × 4 comes out as 20
Sidekick.game(Sidekick.shell({
  shell: "heist",
  title: "Museum Heist: Times Before Plus",
  emoji: "🖼",
  premise: "Sneak the paintings BACK in! Every sign is a laser beam. Put them out in the right order.",
  outro: "Times and divide go first. Then plus and minus, left to right.",
  hint: "Look for a times or a divide beam. That one goes out first.",
  tag: "works_left_to_right",
  rounds: [
    { expr: [2, "+", 3, "×", 4], trap: [1, 2] },
    { expr: [10, "−", 2, "×", 3], trap: [1, 2] },
    { expr: [4, "+", 12, "÷", 2], trap: [1, 2] },
    { expr: [20, "−", 2, "×", 3, "+", 4], trap: [1, 2, 3] },
    { alt: [{ expr: [30, "−", 4, "×", 5, "+", 2], trap: [1, 2, 3] }, { expr: [18, "−", 12, "÷", 3, "+", 2], trap: [1, 2, 3] }, { expr: [16, "−", 2, "×", 4, "+", 3], trap: [1, 2, 3] }, { expr: [24, "−", 8, "÷", 2, "+", 5], trap: [1, 2, 3] }] }
  ],
}));
