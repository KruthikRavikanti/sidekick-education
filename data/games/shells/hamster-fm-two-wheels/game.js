// Hamster FM: Two Wheels. Skill 1.NBT.C.5-2. 10 less than a two-digit number: one ten goes, the ones stay.
// The mistake: one is taken from both digits. 62 becomes 51, and that is 11 less.
Sidekick.game(Sidekick.shell({
  shell: "hamsterfm",
  title: "Hamster FM: Two Wheels",
  emoji: "🐹",
  room: "green",
  premise: "Two hamsters run this radio: one for the tens, one for the ones. Turn it to 10 less!",
  outro: "Ten less is one ten less. The ones do not move.",
  hint: "Which wheel is the tens wheel?",
  tag: "takes_one_from_both_digits",
  rounds: [
    { kind: "less", n: 62 },
    { kind: "lamps", n: 45 },
    { kind: "less", n: 88, off: true },
    { kind: "lamps", n: 73 },
    { alt: [
      { kind: "less", n: 14, off: true },
      { kind: "less", n: 97, off: true },
      { kind: "less", n: 51, off: true }
    ] }
  ],
  spares: [
    { kind: "less", n: 36 },
    { kind: "less", n: 79, off: true },
    { kind: "less", n: 23, off: true },
    { kind: "lamps", n: 58 },
    { kind: "lamps", n: 34 },
    { kind: "lamps", n: 92 }
  ]
}));
