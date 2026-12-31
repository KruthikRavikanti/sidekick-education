// Dust Bunny Castle: The Late Bunnies. Skill 5.NBT.B.5-1. The standard algorithm for multi-digit numbers.
// The slip: the carried ten is added to the next digit before it is multiplied, so it is multiplied too (47 × 6: (4 + 4) × 6, "482").
Sidekick.game(Sidekick.shell({
  shell: "dustcastle",
  title: "Dust Bunny Castle: The Late Bunnies",
  emoji: "🐰",
  premise: "Lightning makes copies of dust bunnies. But some come late, and they have had their zap already!",
  outro: "Multiply first. Then add the tens that were carried. They were multiplied one column ago.",
  hint: "The late ones were zapped one column ago. Multiply without them, then add them.",
  tag: "carry_is_multiplied_too",
  rounds: [
    { kind: "zap", a: 47, b: 6 },
    { kind: "zap", a: 326, b: 4 },
    { kind: "zap", a: 508, b: 7 },
    { kind: "zap", a: 36, b: 24 },
    { alt: [
      { kind: "zap", a: 247, b: 36, give: true },
      { kind: "zap", a: 358, b: 42, give: true },
      { kind: "zap", a: 164, b: 53, give: true },
      { kind: "zap", a: 237, b: 45, give: true }
    ] }
  ],
  spares: [
    { kind: "zap", a: 68, b: 4 },
    { kind: "zap", a: 274, b: 3 },
    { kind: "zap", a: 605, b: 8 },
    { kind: "zap", a: 27, b: 43 },
    { kind: "zap", a: 58, b: 32 }
  ]
}));
