// Beeping Kangaroo: Forward or Back? Skill 2.MD.B.6-2. Sums and differences as hops on a number line.
// The mistake: every hop goes forward, a minus too. 17 - 6 lands on 23 and not on 11.
Sidekick.game(Sidekick.shell({
  shell: "beeproo",
  title: "Beeping Kangaroo: Forward or Back?",
  emoji: "🚌",
  premise: "Rosie is a bus, and she beeps when she hops back. Bring every rider home!",
  outro: "Plus hops to bigger numbers. Minus hops back to smaller ones.",
  hint: "Look at the sign on the ticket. Is it a plus or a minus?",
  tag: "hops_forward_for_minus",
  rounds: [
    { kind: "hops", from: 17, legs: [-6] },
    { kind: "hops", from: 14, legs: [-8] },
    { kind: "hops", from: 8, legs: [5, -3] },
    { kind: "hops", from: 9, legs: [-4, 7] },
    { alt: [
      { kind: "hops", from: 6, legs: [9, -7] },
      { kind: "hops", from: 11, legs: [4, -9] },
      { kind: "hops", from: 12, legs: [-8, 3] }
    ] }
  ],
  spares: [
    { kind: "hops", from: 15, legs: [-7] },
    { kind: "hops", from: 18, legs: [-5] },
    { kind: "hops", from: 13, legs: [-9] },
    { kind: "hops", from: 7, legs: [6, -4] },
    { kind: "hops", from: 10, legs: [-6, 5] },
    { kind: "hops", from: 5, legs: [9, -2] }
  ]
}));
