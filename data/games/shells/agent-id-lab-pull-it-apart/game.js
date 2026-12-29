// Agent ID Lab: Pull It Apart. Skill 2.NBT.A.3-3. Expanded form shows what each digit is worth.
// The known slip: 3 + 5 + 2 for 352.
Sidekick.game(Sidekick.shell({
  shell: "agentcards",
  title: "Agent ID Lab: Pull It Apart",
  emoji: "🔎",
  premise: "A number is hiding its zeros! Pull each card long to find them.",
  outro: "Every digit has its own size. 352 = 300 + 50 + 2.",
  hint: "Pull the card until its end lines up with the ones place.",
  tag: "adds_bare_digits",
  glass: "#d3ffd9",
  crew: 2,
  rounds: [
    { kind: "pull", split: 352, trap: [0, 0, 0] },
    { kind: "pull", split: 708, trap: [0, 0] },
    { kind: "pull", split: 264, trap: [0, 0, 0] },
    { kind: "pull", split: 930, trap: [0, 0] },
    { alt: [
      { kind: "pull", split: 581, trap: [0, 0, 0] },
      { kind: "pull", split: 406, trap: [0, 0] },
      { kind: "pull", split: 739, trap: [0, 0, 0] },
    ] },
  ],
}));
