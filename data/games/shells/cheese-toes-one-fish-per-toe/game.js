// Cheese Toes: One Fish per Toe. Skill 1.NBT.C.4-1. Add a two-digit and a one-digit number: 34 + 5.
// The mistake: every digit is just ones, so 34 + 5 becomes 3 + 4 + 5 = 12.
Sidekick.game(Sidekick.shell({
  shell: "cheesetoes",
  title: "Cheese Toes: One Fish per Toe",
  emoji: "🐟",
  premise: "These monsters have toes that smell of cheese! A big one has ten toes, a tot has one. One fish cleans one toe.",
  outro: "The 3 in 34 is three tens. 34 + 5 is 3 tens and 9 ones: 39.",
  hint: "Count ten for each big one. Then count on for the tots.",
  tag: "every_digit_is_just_ones",
  rounds: [
    { kind: "fish", a: 23, b: 4 },
    { kind: "fish", a: 34, b: 5 },
    { kind: "fish", a: 42, b: 6, steam: true },
    { kind: "fish", a: 3, b: 35 },
    { alt: [
      { kind: "fish", a: 43, b: 3, steam: true },
      { kind: "fish", a: 31, b: 6, steam: true },
      { kind: "fish", a: 21, b: 8, steam: true }
    ] }
  ],
  spares: [
    { kind: "fish", a: 22, b: 6 },
    { kind: "fish", a: 32, b: 3 },
    { kind: "fish", a: 24, b: 2, steam: true },
    { kind: "fish", a: 41, b: 4, steam: true },
    { kind: "fish", a: 5, b: 31 },
    { kind: "fish", a: 2, b: 42 }
  ]
}));
