// Prickle Park: Almost Twins. Skill K.G.B.4-2. How are two shapes alike, and how are they different?
// The slip: the number of sides is the same, so the shapes are called the same, and nobody looks how long the sides are.
Sidekick.game(Sidekick.shell({
  shell: "pricklepark",
  park: "evening",
  title: "Prickle Park: Almost Twins",
  emoji: "🎀",
  premise: "Two shapes with just as many sides. But one row of porcupines does not fit both. Look closely!",
  outro: "Two shapes can have the same number of sides and still be different. Look how long the sides are.",
  hint: "Both have the same number of sides. Now look: which of his sides are long?",
  tag: "same_number_so_same_shape",
  rounds: [
    { kind: "twin", friend: "square", shape: "rect" },
    { kind: "twin", friend: "talltri", shape: "triangle" },
    { kind: "twin", friend: "square", shape: "lampshade" },
    { kind: "twin", friend: "square", shape: "talltri", hint: "Count his sides. Now look: which of them are long?" },
    { alt: [
      { kind: "twin", friend: "hexagon", shape: "longhex" },
      { kind: "twin", friend: "pentagon", shape: "house" },
      { kind: "twin", friend: "pentagon", shape: "tallhouse" },
      { kind: "twin", friend: "hexagon", shape: "gem" }
    ] }
  ],
  spares: [
    { kind: "twin", friend: "rect", shape: "square" },
    { kind: "twin", friend: "triangle", shape: "flattri" },
    { kind: "twin", friend: "tallhouse", shape: "pentagon" },
    { kind: "twin", friend: "longhex", shape: "hexagon" }
  ]
}));
