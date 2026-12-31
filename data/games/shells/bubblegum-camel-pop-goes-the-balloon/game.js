// Bubblegum Camel: Pop Goes the Balloon. Skill 2.NBT.B.7-2. Subtract 3-digit numbers, also across a zero.
// The known slip: the smaller digit is taken from the larger one in each place (403 - 156 = 353).
Sidekick.game(Sidekick.shell({
  shell: "gumcamel",
  title: "Bubblegum Camel: Pop Goes the Balloon",
  emoji: "🌵",
  premise: "An order has holes for gum. Too few gumballs? Pop a bubble with the cactus: ten new ones!",
  outro: "Too few in one place? Open a bigger one. A hundred is ten tens, a ten is ten ones.",
  hint: "Can this shelf fill all the holes under it? If not, pop one from the shelf next to it.",
  tag: "takes_smaller_from_larger",
  sky: "sunset",
  rounds: [
    { kind: "sub", a: 342, b: 126 },
    { kind: "sub", a: 305, b: 148, hint: "No bubble to pop? Pop a balloon first." },
    { kind: "sub", a: 628, b: 364 },
    { kind: "sub", a: 500, b: 237, hint: "Only balloons! Pop one, then pop one of its bubbles." },
    { alt: [
      { kind: "sub", a: 604, b: 258 },
      { kind: "sub", a: 702, b: 365 },
      { kind: "sub", a: 836, b: 472 }
    ] }
  ],
  spares: [
    { kind: "sub", a: 801, b: 426 },
    { kind: "sub", a: 563, b: 238 },
    { kind: "sub", a: 471, b: 155 },
    { kind: "sub", a: 406, b: 179 },
    { kind: "sub", a: 903, b: 547 },
    { kind: "sub", a: 716, b: 342 },
    { kind: "sub", a: 857, b: 395 },
    { kind: "sub", a: 400, b: 162 },
    { kind: "sub", a: 600, b: 413 }
  ]
}));
