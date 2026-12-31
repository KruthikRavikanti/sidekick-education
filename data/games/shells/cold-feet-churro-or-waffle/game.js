// Cold Feet: Churro or Waffle. Skill 3.MD.C.5-1. Area is measured in square units: one unit square is one square unit.
// The slip: units and square units are taken for the same thing, so an area gets plain units, like a length.
Sidekick.game(Sidekick.shell({
  shell: "coldfeet",
  title: "Cold Feet: Churro or Waffle",
  emoji: "🧇",
  premise: "Cedric has 40 bare feet, and the floor is ice cold! Bake him a warm waffle floor.",
  outro: "Units tell how long. Square units tell how much floor is covered.",
  hint: "Read the order again. Does it say units or SQUARE units?",
  tag: "square_unit_same_as_unit",
  rounds: [
    { kind: "rug", n: 6 },
    { kind: "line", n: 5, for: "snail" },
    { kind: "floor", w: 4, h: 2, hint: "What covers a floor: a thin line or a square?" },
    { kind: "long", n: 7, hint: "How long is he? Go along him from tail to nose." },
    { alt: [
      { kind: "rug", n: 5 },
      { kind: "floor", w: 3, h: 3 },
      { kind: "line", n: 5, for: "milk" },
      { kind: "floor", w: 5, h: 2 }
    ] }
  ],
  spares: [
    { kind: "rug", n: 4 },
    { kind: "rug", n: 3 },
    { kind: "line", n: 4, for: "milk" },
    { kind: "line", n: 3, for: "snail" },
    { kind: "floor", w: 2, h: 2, hint: "What covers a floor: a thin line or a square?" },
    { kind: "floor", w: 3, h: 2, hint: "What covers a floor: a thin line or a square?" },
    { kind: "long", n: 5, hint: "How long is he? Go along him from tail to nose." },
    { kind: "long", n: 6, hint: "How long is he? Go along him from tail to nose." }
  ]
}));
