// Budget Teleport: Corner to Corner. Skill 8.G.A.2-2. A slide is described by how far one corner moves to the same corner of the picture: 5 right.
// The slip: only the space between the two figures is measured, 3 and not 5, and the passenger lands inside a vending machine.
Sidekick.game(Sidekick.shell({
  shell: "budgetteleport",
  title: "Budget Teleport: Corner to Corner",
  emoji: "🌵",
  premise: "Tell the beam exactly how far and which way. It does what you say, not what you mean.",
  outro: "Pick one corner and find the same corner again. That is how far every point moved.",
  hint: "Which corner did you start from? Find that very same corner on the gate.",
  tag: "measures_the_space_between",
  rounds: [
    { kind: "beam", guy: "tri", at: [1, 2], to: [6, 2] },
    { kind: "beam", guy: "ramp", at: [2, 1], to: [2, 6] },
    { kind: "beam", guy: "pee", at: [4, 1], to: [-3, -3], axes: [-7, -4] },
    { kind: "beam", guy: "boot", at: [1, 1], to: [9, 4], flip: true },
    { alt: [
      { kind: "beam", guy: "ell", at: [0, 4], to: [9, 1], flip: true },
      { kind: "beam", guy: "flag", at: [3, 1], to: [-5, -3], axes: [-7, -4] },
      { kind: "beam", guy: "tri", at: [1, 5], to: [8, 1], flip: true }
    ] }
  ],
  spares: [
    { kind: "beam", guy: "pee", at: [10, 3], to: [3, 3] },
    { kind: "beam", guy: "boot", at: [1, 4], to: [9, 4] },
    { kind: "beam", guy: "tri", at: [6, 0], to: [6, 6] },
    { kind: "beam", guy: "pee", at: [9, 6], to: [9, 0] },
    { kind: "beam", guy: "ell", at: [1, 0], to: [8, 5] },
    { kind: "beam", guy: "ramp", at: [2, -3], to: [-6, 2], axes: [-7, -4] },
    { kind: "beam", guy: "ramp", at: [1, 6], to: [9, 2], flip: true },
    { kind: "beam", guy: "pee", at: [11, 1], to: [2, 5], flip: true }
  ]
}));
