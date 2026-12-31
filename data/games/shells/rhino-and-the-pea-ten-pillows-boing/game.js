// Rhino and the Pea: Ten Pillows, Boing! Skill 2.NBT.B.5-1. 36 + 27: 5 mattresses and 13 pillows, and ten pillows are one more mattress.
// The slip: both digits of 13 go into the ones place, so 36 + 27 = 513.
Sidekick.game(Sidekick.shell({
  shell: "rhinopea",
  title: "Rhino and the Pea: Ten Pillows, Boing!",
  emoji: "🫛",
  premise: "The rhino princess feels a pea in her bed. Pile it higher, bounce, and find a ladder that fits!",
  outro: "Ten ones make one ten. So 5 tens and 13 ones is 63.",
  hint: "Are there ten pillows? Bounce them into a mattress first.",
  tag: "writes_two_digits_in_one_place",
  rounds: [
    { kind: "jump", a: 36, b: 27 },
    { kind: "jump", a: 48, b: 25 },
    { kind: "jump", a: 26, b: 38, fix: true },
    { kind: "jump", a: 34, b: 23, flat: true, tag: "carries_a_ten_that_is_not_there" },
    { alt: [
      { kind: "jump", a: 37, b: 45 },
      { kind: "jump", a: 43, b: 36, flat: true, tag: "carries_a_ten_that_is_not_there" },
      { kind: "jump", a: 44, b: 47 }
    ] }
  ],
  spares: [
    { kind: "jump", a: 28, b: 46 },
    { kind: "jump", a: 35, b: 29 },
    { kind: "jump", a: 17, b: 53 },
    { kind: "jump", a: 39, b: 49 }
  ]
}));
