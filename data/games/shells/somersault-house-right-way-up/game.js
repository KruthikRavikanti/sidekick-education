// Somersault House: Right Way Up. Skill 3.MD.D.8-1. Perimeter: every side lies down once, so all the sides are added.
// The mistake: only the two numbers on the drawing are added. 6 by 4 gives 10, and after 10 steps the house stands on its head.
Sidekick.game(Sidekick.shell({
  shell: "somersault",
  title: "Somersault House: Right Way Up",
  emoji: "🏡",
  premise: "This house moves by rolling over. Lay enough lawn for one whole somersault!",
  outro: "Every side lies on the lawn once. Add all the sides, also the ones with no number.",
  hint: "Which sides lie on the lawn, one after the other?",
  tag: "adds_only_two_sides",
  rounds: [
    { kind: "lawn", house: [6, 4] },
    { kind: "lawn", house: [7, 2] },
    { kind: "lawn", house: [5, 6, 4] },
    { kind: "lawn", house: [6] },
    { alt: [
      { kind: "lawn", house: [8, 3] },
      { kind: "lawn", house: [9, 4] },
      { kind: "lawn", house: [20, 15], by: 5 }
    ] }
  ],
  spares: [
    { kind: "lawn", house: [5, 3] },
    { kind: "lawn", house: [4, 3] },
    { kind: "lawn", house: [6, 6, 5] },
    { kind: "lawn", house: [7, 8, 6] },
    { kind: "lawn", house: [7] },
    { kind: "lawn", house: [3] }
  ]
}));
