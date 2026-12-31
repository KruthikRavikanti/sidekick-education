// Llama Spit Cup: The Relay. Skill 4.MD.B.4-2. Solve add and subtract problems using a line plot.
// The mistake: every place on the plot is counted only once, so two at 1/4 and one at 1/2 make 3/4 and not 1.
Sidekick.game(Sidekick.shell({
  shell: "llamacup",
  title: "Llama Spit Cup: The Relay",
  emoji: "🏆",
  premise: "The team spits a relay. Each llama stands where the last pit fell. The frog king wants to catch the very last pit.",
  outro: "Every X on a line plot is one length. Three X at {1/4} means {1/4} + {1/4} + {1/4}.",
  hint: "How many are at each place? Add the length once for each of them.",
  tag: "counts_each_place_once",
  rounds: [
    { kind: "relay", set: "1/4 1/4 1/2" },
    { kind: "relay", set: "1/8 1/8 1/8 1/2 1/2" },
    { kind: "relay", set: "3/4 3/4", back: "1/8 1/8 1/8", marks: "x" },
    { kind: "relay", set: "1/4 1/4 1/4 5/8 5/8", marks: "x", sits: true },
    { alt: [
      { kind: "relay", set: "1/8 1/4 1/4 3/4 3/4", marks: "x" },
      { kind: "relay", set: "1/4 1/4 1/4 3/8 3/8 3/4", marks: "x" },
      { kind: "relay", set: "1/2 3/4 3/4", back: "1/8 1/8", marks: "x" }
    ] }
  ],
  spares: [
    { kind: "relay", set: "1/4 1/4 1/4 1/2" },
    { kind: "relay", set: "3/8 3/8 1/8", sits: true },
    { kind: "relay", set: "1/2 1/2 1/2", back: "1/4 1/4 1/4", marks: "x" },
    { kind: "relay", set: "7/8 7/8", back: "1/8 1/8", marks: "x" },
    { kind: "relay", set: "1/8 1/8 1/2 1/2", marks: "x", sits: "right" }
  ]
}));
