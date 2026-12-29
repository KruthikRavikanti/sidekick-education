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
    { kind: "twice", a: [1, 2], b: [3, 4], ask: "Snails hide in green! {1/2} across, {3/4} down. How much is green?" },
    { kind: "twice", a: [2, 3], b: [4, 5], ask: "Pirates want lucky green. {2/3} across, {4/5} down. How much is it?" },
    { kind: "twice", a: [3, 4], b: [2, 3], ask: "The moon has no grass! {3/4} across, {2/3} down. How much is green?" },
    { kind: "twice", a: [5, 6], b: [1, 2], ask: "A flag for the pickle museum: {5/6} across, {1/2} down. How green is it?" },
    { alt: [{ kind: "twice", a: [3, 5], b: [2, 3], ask: "Dragons love green. {3/5} across, {2/3} down. How much is green?" }, { kind: "twice", a: [3, 4], b: [3, 5], ask: "The frog school flag: {3/4} across, {3/5} down. How much is green?" }, { kind: "twice", a: [2, 5], b: [3, 4], ask: "The cactus club flag: {2/5} across, {3/4} down. How much is green?" }] }
  ],
}));
