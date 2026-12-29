// Block Zoo: No Holes. Skill K.G.B.6-2.
// Filling an outline with smaller shapes: the tummy takes square blocks and triangle blocks, and both kinds must be used.
// The known slip: stopping with half a square still empty
Sidekick.game(Sidekick.shell({
  shell: "blockzoo",
  title: "Block Zoo: No Holes",
  emoji: "🐻",
  premise: "Use square blocks and triangle blocks. Leave no holes!",
  outro: "Fill every bit: squares, and triangles in pairs.",
  hint: "Look for a half that is still empty. A triangle fits there.",
  tag: "leaves_a_hole",
  rounds: [
    { hole: 2, with: "mix", trap: { sq: 1, tri: 1 } },
    { hole: 3, with: "mix", trap: { sq: 2, tri: 1 } },
    { hole: 4, with: "mix", trap: { sq: 3, tri: 1 } },
    { hole: 5, with: "mix", trap: { sq: 4, tri: 1 } },
    { alt: [{ hole: 4, with: "mix", trap: { sq: 2, tri: 3 } }, { hole: 6, with: "mix", trap: { sq: 5, tri: 1 } }, { hole: 3, with: "mix", trap: { sq: 1, tri: 3 } }, { hole: 5, with: "mix", trap: { sq: 3, tri: 3 } }] },
  ],
}));
