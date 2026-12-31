// Dust Bunny Castle: The Runaway Zeros. Skill 5.NBT.B.5-2. Estimate to check a product.
// The slip: 6 × 5 = 30 has a 0 already, and it is taken for one of the zeros of 600 and 50, so 600 × 50 becomes 3,000.
Sidekick.game(Sidekick.shell({
  shell: "dustcastle",
  place: "yard",
  title: "Dust Bunny Castle: The Runaway Zeros",
  emoji: "🏰",
  premise: "The Count's printer cannot stop printing. Make an estimate, then cut the paper where it makes sense!",
  outro: "6 × 5 = 30. Then come all three zeros of 600 and 50: 30,000.",
  hint: "Multiply the front digits. Then add every zero of both round numbers.",
  tag: "zero_of_the_product_used_up",
  rounds: [
    { kind: "rooms", a: 612, b: 48 },
    { kind: "rooms", a: 38, b: 51 },
    { kind: "rooms", a: 397, b: 52 },
    { kind: "rooms", a: 5870, b: 52 },
    { alt: [
      { kind: "rooms", a: 813, b: 47 },
      { kind: "rooms", a: 63, b: 31, tag: "adds_zeros_by_habit" },
      { kind: "rooms", a: 4120, b: 53 },
      { kind: "rooms", a: 489, b: 81 }
    ] }
  ],
  spares: [
    { kind: "rooms", a: 64, b: 49 },
    { kind: "rooms", a: 412, b: 21, tag: "adds_zeros_by_habit" },
    { kind: "rooms", a: 521, b: 38 },
    { kind: "rooms", a: 79, b: 52 },
    { kind: "rooms", a: 218, b: 46 },
    { kind: "rooms", a: 4960, b: 59 }
  ]
}));
