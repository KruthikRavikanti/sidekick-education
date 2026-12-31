// Sticky Note Night: Four Square Feet. Skill 3.MD.C.6-2. 4 square feet are 4 squares, each 1 foot by 1 foot.
// The mistake: 4 square feet is read as a square that is 4 feet long on every side (16 squares).
Sidekick.game(Sidekick.shell({
  shell: "stickynight",
  title: "Sticky Note Night: Four Square Feet",
  emoji: "🚪",
  premise: "The plan says how much of the principal's door to cover. Take the right notes, and not one too many!",
  outro: "4 square feet means 4 squares, and every one is 1 foot by 1 foot.",
  hint: "One note is 1 square unit. How many notes does the plan ask for?",
  tag: "square_units_as_a_big_square",
  rounds: [
    { kind: "order", n: 4, unit: "foot", thing: "door" },
    { kind: "side", n: 3, unit: "foot", thing: "tv" },
    { kind: "order", n: 6, unit: "inch", thing: "phone" },
    { kind: "side", n: 4, unit: "meter", thing: "bus" },
    { alt: [
      { kind: "order", n: 5, unit: "meter", thing: "bus" },
      { kind: "order", n: 7, unit: "cm", thing: "cookie" },
      { kind: "order", n: 3, unit: "inch", thing: "book" }
    ] }
  ],
  spares: [
    { kind: "order", n: 6, unit: "foot", thing: "bed" },
    { kind: "order", n: 5, unit: "cm", thing: "phone" },
    { kind: "side", n: 5, unit: "inch", thing: "laptop" },
    { kind: "side", n: 6, unit: "foot", thing: "bed" }
  ]
}));
