// Wrap Party: Big in the Mirror. Skill 5.OA.A.2-2. 3 × (1,846 + 615) is 3 times as big as all of 1,846 + 615, and nobody has to add.
// The slip: the 3 works only on the number beside it, so 3 times 1,846 and then plain 615. Round 3 has no brackets, and there that is right.
Sidekick.game(Sidekick.shell({
  shell: "wrapparty", hall: "night",
  title: "Wrap Party: Big in the Mirror",
  emoji: "🪩",
  premise: "A fun house mirror makes mummies huge or tiny. Rub the right glass, and never add a thing!",
  outro: "The number outside works on everybody in the brackets. You can see it without adding.",
  hint: "Look for the brackets. Who is inside them?",
  tag: "outside_number_on_one_part",
  rounds: [
    { kind: "mirror", sum: [1846, 615], op: "× 3" },
    { kind: "mirror", sum: [1520, 760], op: "÷ 3" },
    { kind: "mirror", sum: [1240, 620], op: "× 2", only: 0, tag: "sees_brackets_that_are_not_there" },
    { kind: "mirror", sum: [915, 1830], who: ["cat", "mimi"], op: "× 2" },
    { alt: [
      { kind: "mirror", sum: [2136, 1068, 712], op: "× 3" },
      { kind: "mirror", sum: [1380, 690], op: "× 3", only: 0, tag: "sees_brackets_that_are_not_there" },
      { kind: "mirror", sum: [870, 2175, 725], who: ["cat", "mimi", "mouse"], op: "× 4", turn: true }
    ] }
  ],
  spares: [
    { kind: "mirror", sum: [2418, 1209], op: "× 4" },
    { kind: "mirror", sum: [1372, 686], op: "× 3", turn: true },
    { kind: "mirror", sum: [2754, 1377], op: "÷ 4" },
    { kind: "mirror", sum: [830, 1660], who: ["cat", "mimi"], op: "÷ 2" },
    { kind: "mirror", sum: [1430, 715], op: "× 3", only: 1, tag: "sees_brackets_that_are_not_there" },
    { kind: "mirror", sum: [940, 1880], who: ["cat", "mimi"], op: "× 4", only: 0, tag: "sees_brackets_that_are_not_there" }
  ]
}));
