// Slime Lab: Tiny Cups. Skill 5.NF.B.7-1. A unit fraction shared by a whole number makes a smaller unit fraction.
// The known slip: thinking the answer must be bigger, so 1/3 ÷ 4 becomes 4/3.
Sidekick.game(Sidekick.shell({
  shell: "slimelab",
  room: "cups",
  title: "Slime Lab: Tiny Cups",
  emoji: "🧪",
  premise: "Friends came for slime! Make the cups just the right size so everyone gets the same.",
  outro: "Share a small part and each share is even smaller.",
  hint: "All the cups together must hold just the slime in the tank.",
  tag: "divide_makes_bigger",
  rounds: [
    { cup: [2, 3] },
    { cup: [3, 4] },
    { cup: [5, 2] },
    { cup: [4, 3] },
    { alt: [{ cup: [3, 2] }, { cup: [2, 5] }, { cup: [2, 4] }] }
  ],
}));
