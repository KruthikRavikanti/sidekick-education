// The Long Arm of Lou: Past the Wall. Skill 8.G.B.8-1. The two legs between two points.
// The mistake: dropping the minus, so from -2 to 3 looks like 1 and not 5.
Sidekick.game(Sidekick.shell({
  shell: "longarm",
  title: "The Long Arm of Lou: Past the Wall",
  emoji: "🛋️",
  premise: "Lou will not leave his couch. Order an arm with an elbow that reaches the snack in the next room.",
  outro: "On two sides of 0 the distances add up: from −2 to 3 is 2 and then 3 more.",
  hint: "Is there a 0 in between? Go to 0 first, then go on.",
  tag: "drops_the_minus",
  rounds: [
    { kind: "bend", lou: [-2, 1], at: [3, 4], get: "🍕", lit: true },
    { kind: "bend", lou: [-4, -1], at: [2, 3], get: "🍩" },
    { kind: "bend", lou: [-8, -2], at: [-3, 5], get: "🥪", hint: "Along, both numbers are on the same side of 0. Up, they are not." },
    { kind: "bend", lou: [6, 3], at: [-2, -1], get: "🎮" },
    { alt: [
      { kind: "bend", lou: [-5, 6], at: [4, -4], get: "🍦" },
      { kind: "bend", lou: [3, -4], at: [-8, 2], get: "🧀" },
      { kind: "bend", lou: [-1, -5], at: [9, -2], get: "🍌" }
    ] }
  ],
  spares: [
    { kind: "bend", lou: [-3, 2], at: [1, 8], get: "🧃" },
    { kind: "bend", lou: [4, -2], at: [-3, 6], get: "🍪" }
  ]
}));
