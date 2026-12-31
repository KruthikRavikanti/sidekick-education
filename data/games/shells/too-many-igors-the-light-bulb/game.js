// Too Many Igors: The Light Bulb. Skill 6.EE.A.1-1. A power is one number multiplied again and again. The small number counts the numbers, not the × signs.
// The mistake: 3 to the power of 4 is read as 3 and then four more times 3, and 5 × 5 × 5 is written with a small 2.
Sidekick.game(Sidekick.shell({
  shell: "igors",
  title: "Too Many Igors: The Light Bulb",
  emoji: "⚡",
  premise: "How many Igors does it take to change a light bulb? Pull the lever, and it copies the whole crowd.",
  outro: "The small number counts how often the big number stands there. 3^4 = 3 × 3 × 3 × 3.",
  hint: "Write it long first. How many times does the big number stand there?",
  tag: "counts_times_signs_not_numbers",
  rounds: [
    { kind: "pull", pow: [3, 3] },
    { kind: "write", pow: [2, 4], hint: "Point at every 2 on the note and count." },
    { kind: "pull", pow: [2, 5], hint: "The first 2 stand there already. That is one of the five." },
    { kind: "write", pow: [5, 3], hint: "Count the 5s, not the signs between them." },
    { alt: [
      { kind: "pull", pow: [4, 3] },
      { kind: "pull", pow: [3, 4] },
      { kind: "write", pow: [7, 4], hint: "Count the 7s, not the signs between them." }
    ] }
  ],
  spares: [
    { kind: "pull", pow: [5, 2] },
    { kind: "pull", pow: [4, 2] },
    { kind: "pull", pow: [2, 3] },
    { kind: "write", pow: [6, 3] },
    { kind: "write", pow: [3, 5] }
  ]
}));
