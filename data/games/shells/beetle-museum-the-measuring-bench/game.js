// Beetle Museum: The Measuring Bench. Skill 4.MD.B.4-2.
// The known slip: reads the plot wrong.
Sidekick.game(Sidekick.shell({
  shell: "beetlemuseum",
  title: "Beetle Museum: The Measuring Bench",
  emoji: "📏",
  velvet: "plum",
  premise: "Read the case, then build the answer with blocks. How much longer? How long all together?",
  outro: "Read the lengths, not the number of beetles. Then add or take away.",
  hint: "Read the numbers under the beetles. Then think in eighths.",
  tag: "reads_the_plot_wrong",
  rounds: [
    { bench: "diff", pins: ["3/8", "5/8", "5/8", "3/4", "7/8"], trap: 10 },
    { bench: "stack", of: "1/4", pins: ["1/4", "5/8", "1/4", "7/8", "1/4"], trap: 3 },
    { bench: "pair", pins: ["1/8", "1/2", "3/4", "1/2"], trap: 2 },
    { bench: "diff", pins: ["1/2", "1", "1/4", "1/2"], trap: 10 },
    { alt: [
      { bench: "diff", pins: ["3/8", "1/8", "3/4", "3/8"], trap: 7 },
      { bench: "stack", of: "3/8", pins: ["3/8", "7/8", "3/8", "3/4", "3/8"], trap: 3 },
      { bench: "diff", pins: ["5/8", "7/8", "1/4", "5/8"], trap: 9 },
    ] },
  ],
}));
