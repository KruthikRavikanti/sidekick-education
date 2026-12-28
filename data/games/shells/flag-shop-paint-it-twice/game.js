// Flag Shop: Paint It Twice. Skill 5.NF.B.4-2. Multiply two fractions: the part painted twice, out of all the boxes.
// The known slip: cross-multiplying, 2 × 5 over 3 × 4.
Sidekick.game(Sidekick.shell({
  shell: "flagshop",
  title: "Flag Shop: Paint It Twice",
  emoji: "🚩",
  premise: "Roll yellow across. Roll blue down. Painted twice turns green! Nibbles the goat eats any flag with a silly tag.",
  outro: "To multiply fractions, multiply the tops, then multiply the bottoms.",
  hints: ["Look at the green part. How many boxes wide? How many tall?", "Top tiles go on top. Bottom tiles go on the bottom."],
  tag: "cross_multiplies",
  sky: 0,
  rounds: [
    { kind: "twice", a: [1, 2], b: [3, 4] },
    { kind: "twice", a: [2, 3], b: [4, 5] },
    { kind: "twice", a: [3, 4], b: [2, 3] },
    { kind: "twice", a: [5, 6], b: [1, 2] },
    { alt: [{ kind: "twice", a: [3, 5], b: [2, 3] }, { kind: "twice", a: [3, 4], b: [3, 5] }, { kind: "twice", a: [2, 5], b: [3, 4] }] }
  ],
}));
