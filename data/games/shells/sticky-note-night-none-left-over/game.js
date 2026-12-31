// Sticky Note Night: None Left Over. Skill 3.MD.C.6-1. Area is how many unit squares cover a shape, and two half squares make one.
// The mistake: every half square is counted as a whole one (6 whole and 4 halves becomes 10, not 8).
Sidekick.game(Sidekick.shell({
  shell: "stickynight",
  title: "Sticky Note Night: None Left Over",
  emoji: "📝",
  premise: "Two raccoons cover the principal's things with sticky notes while he sleeps. No note may be left over!",
  outro: "Count the whole squares. Then count the halves two by two.",
  hint: "Look at the halves. How many of them fill one whole square?",
  tag: "counts_halves_as_wholes",
  rounds: [
    { kind: "cover", shape: [".AB.", "A##B", "####"], thing: "birdhouse" },
    { kind: "pad", shape: [".AB..", ".##..", "D###C"], thing: "boat" },
    { kind: "cover", shape: ["A###BA", "D###CD"], thing: "wooden fish" },
    { kind: "pad", shape: [".AB.", ".##.", ".##.", ".##.", "A##B"], thing: "rocket" },
    { alt: [
      { kind: "pad", shape: ["B..A", "####", "####", "D##C"], thing: "cat mask" },
      { kind: "pad", shape: ["A####B", "D####C", ".####."], thing: "best shirt" },
      { kind: "pad", shape: ["..AB..", ".A##B.", "A####B", "D####C", ".D##C.", "..DC.."], thing: "giant diamond" }
    ] }
  ],
  spares: [
    { kind: "cover", shape: [".AB.", "A##B", ".##."], thing: "little tree" },
    { kind: "cover", shape: [".AB.", "A##B", "D##C", ".DC."], thing: "kite" },
    { kind: "pad", shape: ["ABAB", "####", "D##C", ".DC."], thing: "wooden heart" },
    { kind: "pad", shape: ["..##..", "..##..", "A####B"], thing: "top hat" }
  ]
}));
