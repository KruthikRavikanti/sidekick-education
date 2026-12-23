// Block Zoo: Two Make One. Skill K.G.B.6-1.
// Combining two shapes to make a new shape: a block animal's tummy is made of squares and the child fills it with triangle blocks, two to a square.
// The known slip: using one triangle for each square, so half of every square stays empty
Sidekick.game(Sidekick.shell({
  shell: "blockzoo",
  title: "Block Zoo: Two Make One",
  emoji: "🧸",
  premise: "The block animal has an empty tummy! Fill it with triangle blocks.",
  outro: "Two triangles make one square.",
  hint: "One triangle fills half a square. Add another one!",
  tag: "one_triangle_per_square",
  rounds: [
    { hole: 1, with: "tri", trap: { tri: 1 } },
    { hole: 2, with: "tri", trap: { tri: 2 } },
    { hole: 3, with: "tri", trap: { tri: 3 } },
    { hole: 4, with: "tri", trap: { tri: 4 } },
    { alt: [{ hole: 3, with: "tri", trap: { tri: 3 } }, { hole: 5, with: "tri", trap: { tri: 5 } }, { hole: 4, with: "tri", trap: { tri: 4 } }, { hole: 6, with: "tri", trap: { tri: 6 } }] },
  ],
}));
