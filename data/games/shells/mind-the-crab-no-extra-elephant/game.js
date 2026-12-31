// Mind the Crab: No Extra Elephant. Skill 3.NBT.A.2-1. 245 + 128: 13 ones are a new ten. 7 tens are not a new hundred.
// The slip: a 1 is carried every time, out of habit, so 245 + 128 = 473. Round 3 has two new tens to carry, and there the slip is leaving them out.
Sidekick.game(Sidekick.shell({
  shell: "mindthecrab", sky: "evening",
  title: "Mind the Crab: No Extra Elephant",
  emoji: "🐘",
  premise: "A boat full of friends wants to nap in the hammock too. Swap ten for one, but only when there are ten!",
  outro: "Carry one only when a place has ten or more. No ten, no swap.",
  hint: "Look at each place. Are there ten? Then ten go out and one comes in.",
  tag: "carries_every_time",
  rounds: [
    { kind: "join", a: 245, b: 128 },
    { kind: "join", a: 264, b: 183 },
    { kind: "join", a: 387, b: 246, tag: "leaves_out_the_new_ten" },
    { kind: "join", a: 356, b: 237, mend: true, hint: "How many sheep are there now? Is that ten?" },
    { alt: [
      { kind: "join", a: 418, b: 365 },
      { kind: "join", a: 572, b: 264 },
      { kind: "join", a: 476, b: 258, tag: "leaves_out_the_new_ten" }
    ] }
  ],
  spares: [
    { kind: "join", a: 427, b: 135, mend: true },
    { kind: "join", a: 317, b: 236 },
    { kind: "join", a: 436, b: 148 },
    { kind: "join", a: 351, b: 276 },
    { kind: "join", a: 483, b: 235 },
    { kind: "join", a: 278, b: 145, tag: "leaves_out_the_new_ten" },
    { kind: "join", a: 456, b: 389, tag: "leaves_out_the_new_ten" }
  ]
}));
