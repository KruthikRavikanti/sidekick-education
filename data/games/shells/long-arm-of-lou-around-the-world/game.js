// The Long Arm of Lou: Around the World. Skill 8.G.B.8-2. Distance between two points with the Pythagorean theorem.
// The mistake: stopping at a² + b² = 25 and calling it the distance. The square root is missing.
Sidekick.game(Sidekick.shell({
  shell: "longarm",
  title: "The Long Arm of Lou: Around the World",
  emoji: "🌍",
  premise: "Lou wants a straight arm now. Too long by a lot, and it comes back to him around the world.",
  outro: "a² + b² gives the square on the arm. The arm is one side of it, so take the square root.",
  hint: "You have the square on the arm. Which number times itself makes it?",
  tag: "forgets_the_square_root",
  rounds: [
    { kind: "straight", lou: [1, 1], at: [5, 4], get: "🍩", legs: true },
    { kind: "straight", lou: [-4, 1], at: [4, 7], get: "🍿" },
    { kind: "straight", lou: [2, -3], at: [14, 2], get: "🧀" },
    { kind: "straight", lou: [5, 9], at: [-4, -3], get: "🥤" },
    { alt: [
      { kind: "straight", lou: [-8, -2], at: [7, 6], get: "🍕" },
      { kind: "straight", lou: [-1, 8], at: [4, -4], get: "🍫" },
      { kind: "straight", lou: [3, -5], at: [-3, 3], get: "📱" }
    ] }
  ],
  spares: [
    { kind: "straight", lou: [6, 1], at: [3, 5], get: "🧃" },
    { kind: "straight", lou: [-7, 6], at: [5, -3], get: "🍪" },
    { kind: "straight", lou: [2, -2], at: [-2, 1], get: "🍌" }
  ]
}));
