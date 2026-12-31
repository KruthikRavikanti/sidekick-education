// Beeping Kangaroo: Forward or Back? Skill 2.MD.B.6-2. Sums and differences as hops on a number line.
// The mistake: every hop goes forward, a minus too. 17 - 6 lands on 23 and not on 11. In round 3 it is the other way round: read the hops, write the ticket.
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
    { kind: "hops", from: 38, legs: [7], tag: "hops_back_for_plus" },
    { kind: "ticket", from: 52, legs: [-8] },
    { kind: "hops", from: 63, legs: [-20] },
    { alt: [
      { kind: "hops", from: 26, legs: [9, -7] },
      { kind: "hops", from: 45, legs: [9], tag: "hops_back_for_plus" },
      { kind: "hops", from: 42, legs: [-8, 3] }
    ] }
  ],
  spares: [
    { kind: "hops", from: 15, legs: [-7] },
    { kind: "hops", from: 34, legs: [-9] },
    { kind: "hops", from: 7, legs: [6, -4] },
    { kind: "hops", from: 40, legs: [-6, 5] },
    { kind: "ticket", from: 32, legs: [-5] },
    { kind: "ticket", from: 47, legs: [6], tag: "hops_back_for_plus" },
    { kind: "hops", from: 31, legs: [4, -9] },
    { kind: "ticket", from: 78, legs: [-30] },
    { kind: "hops", from: 58, legs: [-30] }
  ]
}));
