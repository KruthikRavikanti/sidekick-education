// Prickle Park: Scratch Every Side. Skill K.G.B.4-1. Count the sides and the corners of a shape.
// The slip: one side or corner is left out, most often the one at the bottom that the shape sits on (a square, "3").
Sidekick.game(Sidekick.shell({
  shell: "pricklepark",
  title: "Prickle Park: Scratch Every Side",
  emoji: "🦔",
  premise: "Fuzzy shapes itch on every side. Lay a row of porcupines and let them roll over it. Aaah!",
  outro: "Go all the way around a shape. The side at the bottom counts too.",
  hint: "Touch each side or corner once, all the way around. The bottom too!",
  tag: "leaves_one_side_out",
  rounds: [
    { kind: "sides", shape: "square" },
    { kind: "corners", shape: "triangle" },
    { kind: "sides", shape: "hexagon" },
    { kind: "corners", shape: "house" },
    { alt: [
      { kind: "sides", shape: "pentagon" },
      { kind: "sides", shape: "talltri" },
      { kind: "corners", shape: "rect" },
      { kind: "corners", shape: "gem" }
    ] }
  ],
  spares: [
    { kind: "sides", shape: "lampshade" },
    { kind: "sides", shape: "longhex" },
    { kind: "sides", shape: "tallhouse" },
    { kind: "corners", shape: "kite" },
    { kind: "corners", shape: "flattri" }
  ]
}));
