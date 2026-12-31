// Burp Opera: Papa and the Baby. Skill 5.NBT.A.1-2. A digit is worth 1/10 of the same digit one place to its left: 1/10 of 0.6 is 0.06.
// The mistake: 1/10 OF a number is taken for 1/10 LESS, so 1/10 of 0.6 becomes 0.5 and 1/10 of 3 becomes 2.9.
Sidekick.game(Sidekick.shell({
  shell: "burpopera", hall: "blue",
  title: "Burp Opera: Papa and the Baby",
  emoji: "🥤",
  premise: "Baby toad sings with Papa tonight. Fill him with soda until he burps {1/10} as loud!",
  outro: "One tenth of a number is one of ten equal parts. Each digit moves one place to the right.",
  hint: "Ten babies together must be as loud as Papa.",
  tag: "a_tenth_less",
  rounds: [
    { kind: "baby", papa: 0.6 },
    { kind: "baby", papa: 3 },
    { kind: "baby", papa: 0.45 },
    { kind: "baby", papa: 20 },
    { alt: [
      { kind: "baby", grandpa: 4 },
      { kind: "baby", grandpa: 0.7 },
      { kind: "baby", grandpa: 50 }
    ] }
  ],
  spares: [
    { kind: "baby", papa: 0.8 },
    { kind: "baby", papa: 5 },
    { kind: "baby", papa: 0.23 },
    { kind: "baby", papa: 70 },
    { kind: "baby", papa: 1.4 },
    { kind: "baby", grandpa: 2 },
    { kind: "baby", grandpa: 0.9 }
  ]
}));
