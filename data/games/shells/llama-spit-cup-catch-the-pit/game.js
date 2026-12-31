// Llama Spit Cup: Catch the Pit. Skill 4.MD.B.4-1. Make a line plot with measurements in 1/2, 1/4 and 1/8.
// The mistake: the top number counts the marks, so 3/4 goes on the third mark although the marks are eighths.
Sidekick.game(Sidekick.shell({
  shell: "llamacup",
  title: "Llama Spit Cup: Catch the Pit",
  emoji: "🍒",
  premise: "Pocket llamas spit cherry pits, and frogs love to catch them. Put one frog where each pit will land.",
  outro: "The marks are eighths. {3/4} is 3 fourths, and that is {6/8}, not {3/8}.",
  hint: "How many eighths are in one fourth? And in one half?",
  tag: "top_number_counts_the_marks",
  rounds: [
    { kind: "plot", set: "1/4 1/2 1/2 3/4" },
    { kind: "plot", set: "3/4 1/8 1/4 3/4" },
    { kind: "plot", set: "1/2 5/8 1/2 7/8 1/4", seated: true },
    { kind: "plot", set: "3/4 3/8 1/2 3/4 1/8", bare: true },
    { alt: [
      { kind: "plot", set: "1/4 7/8 1/2 1/4 3/8 3/4", bare: true },
      { kind: "plot", set: "3/4 1/8 1/4 5/8 1/2 3/4", bare: true },
      { kind: "plot", set: "1/2 1/2 3/4 1/8 1 1/2", bare: true, seated: "right" }
    ] }
  ],
  spares: [
    { kind: "plot", set: "1/4 3/4 1/4" },
    { kind: "plot", set: "1/2 3/8 1/4 1/2" },
    { kind: "plot", set: "3/4 3/4 5/8 1/2 3/4", seated: true },
    { kind: "plot", set: "1/4 1/2 7/8 1/4 1", bare: true },
    { kind: "plot", set: "3/4 1/2 1/8 1/2 5/8", bare: true }
  ]
}));
