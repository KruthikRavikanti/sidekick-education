// Budget Teleport: Still the Same Guy. Skill 8.G.A.2-1. Slides, turns and flips keep every side and every corner, so a figure stays congruent. Stretching does not.
// The slip: a flipped figure is sent away because it "faces the other way".
Sidekick.game(Sidekick.shell({
  shell: "budgetteleport",
  title: "Budget Teleport: Still the Same Guy",
  emoji: "🧳",
  premise: "The cheapest teleporter in the world. People arrive upside down, flipped, or in XXL.",
  outro: "Turned, flipped or moved, the sides and corners stay the same. That is congruent.",
  hint: "Count his sides on the grid. If they are all the same, try a turn or a flip.",
  tag: "mirror_image_is_another_shape",
  rounds: [
    { kind: "same", who: [["boot", 0, 1], ["pee", 0, 0, [1.5, 1.5]]] },
    { kind: "same", who: [["tri", 1, 0], ["ell", 0, 1], ["ramp", 0, 0, [1, 1.5]]] },
    { kind: "same", who: [["pee", 2, 1], ["flag", 3, 0], ["tri", 0, 1, [1.5, 1]]] },
    { kind: "same", who: [["ramp", 1, 1], ["boot", 2, 0, [1, 1.5]], ["ell", 3, 1]] },
    { alt: [
      { kind: "same", who: [["flag", 1, 1], ["tri", 2, 1], ["pee", 3, 0, [1.5, 1]]] },
      { kind: "same", who: [["ell", 2, 0, [1, 0.75]], ["ramp", 2, 1], ["boot", 3, 1]] },
      { kind: "same", who: [["tri", 3, 1], ["flag", 2, 0, [1.5, 1.5]], ["pee", 1, 1]] }
    ] }
  ],
  spares: [
    { kind: "same", who: [["ramp", 0, 0, [1.25, 1]], ["flag", 0, 1]] },
    { kind: "same", who: [["ell", 1, 1], ["tri", 0, 0, [2, 1]]] },
    { kind: "same", who: [["boot", 1, 0], ["ramp", 3, 1], ["ell", 0, 1, [1, 1.25]]] },
    { kind: "same", who: [["flag", 0, 0, [1, 1.5]], ["pee", 0, 1], ["ramp", 2, 0]] },
    { kind: "same", who: [["tri", 1, 1], ["boot", 0, 0, [1.5, 1]], ["flag", 3, 1]] }
  ]
}));
