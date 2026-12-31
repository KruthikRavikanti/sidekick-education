// Mind the Crab: One Out, Ten In. Skill 3.NBT.A.2-2. 604 − 278: a hundred is ten tens, and one of those tens is ten ones. 9 tens stay.
// The slip: ten ones are taken, but the ten they come from is not crossed out, so 604 − 278 = 336.
Sidekick.game(Sidekick.shell({
  shell: "mindthecrab",
  title: "Mind the Crab: One Out, Ten In",
  emoji: "🦀",
  premise: "Elephants, sheep and chicks nap in a hammock. A crab waits under it. Only fair swaps keep it up!",
  outro: "When ten ones come in, one ten goes out. The number stays the same.",
  hint: "Ten small ones in? Then one bigger friend must go out.",
  tag: "trade_not_paid",
  rounds: [
    { kind: "swim", a: 604, b: 278 },
    { kind: "swim", a: 432, b: 175 },
    { kind: "swim", a: 500, b: 163 },
    { kind: "swim", a: 351, b: 126 },
    { alt: [
      { kind: "swim", a: 703, b: 348 },
      { kind: "swim", a: 402, b: 256 },
      { kind: "swim", a: 800, b: 427 }
    ] }
  ],
  spares: [
    { kind: "swim", a: 505, b: 239 },
    { kind: "swim", a: 600, b: 382 },
    { kind: "swim", a: 634, b: 357 },
    { kind: "swim", a: 541, b: 268 },
    { kind: "swim", a: 472, b: 154 },
    { kind: "swim", a: 380, b: 137 }
  ]
}));
