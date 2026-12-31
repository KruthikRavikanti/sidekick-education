// Moon Cow: A Pillow on Every Face. Skill 2.G.A.1-2. How many faces a cube and other solids have.
// The slip: only the faces that can be seen, or only those around, are counted (a cube, "4" or "3").
Sidekick.game(Sidekick.shell({
  shell: "mooncow",
  sky: "night",
  title: "Moon Cow: A Pillow on Every Face",
  emoji: "🌙",
  premise: "Doris made it to the moon! Now she falls home in a box. Stick pillows on it, or she comes out square.",
  outro: "Faces can hide at the back and under it. A cube has 6 faces.",
  hint: "Look at the back, the top and the bottom too.",
  tag: "hidden_faces_left_out",
  rounds: [
    { kind: "dress", solid: "cube" },
    { kind: "dress", solid: "pyramid" },
    { kind: "order", solid: "flatbox" },
    { kind: "order", solid: "sixbox" },
    { alt: [
      { kind: "order", solid: "cube" },
      { kind: "order", solid: "tent" },
      { kind: "order", solid: "fivebox" }
    ] }
  ],
  spares: [
    { kind: "dress", solid: "tent" },
    { kind: "dress", solid: "longbox" },
    { kind: "dress", solid: "fivebox" },
    { kind: "order", solid: "pyramid" },
    { kind: "order", solid: "longbox" }
  ]
}));
