// Hats Off: One Hat Too Low. Skill 4.NBT.B.4-1. Add big numbers column by column.
// The mistake: the ten that is carried is forgotten. 4,576 + 2,851 gives 6,327 and not 7,427.
Sidekick.game(Sidekick.shell({
  shell: "hatsoff",
  title: "Hats Off: One Hat Too Low",
  emoji: "🎩",
  time: "day",
  premise: "Thousands of hats rain down! Push up the castle doors so nobody gets bonked.",
  outro: "Every ten hats make one big hat next door. Always count that hat too.",
  hint: "Ten hats in one place turn into ONE hat for the next place.",
  tag: "forgets_the_carried_one",
  rounds: [
    { kind: "plus", a: 1348, b: 2325 },
    { kind: "plus", a: 4576, b: 2851 },
    { kind: "plus", a: 2996, b: 7 },
    { kind: "plus", a: 36958, b: 7467, done: true },
    { alt: [
      { kind: "plus", a: 58764, b: 9587 },
      { kind: "plus", a: 27856, b: 46389 },
      { kind: "plus", a: 42513, b: 25364, plain: true, tag: "carries_every_time" }
    ] }
  ],
  spares: [
    { kind: "plus", a: 3457, b: 1268 },
    { kind: "plus", a: 5893, b: 2748 },
    { kind: "plus", a: 6487, b: 946 },
    { kind: "plus", a: 48375, b: 6984, done: true },
    { kind: "plus", a: 19975, b: 8068, done: "right" }
  ]
}));
