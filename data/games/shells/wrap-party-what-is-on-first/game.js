// Wrap Party: What Is On First? Skill 5.OA.A.2-1. "Subtract 4 from 20" is 20 − 4, and "6 less than 4 times 5" is 4 × 5 − 6.
// The slip: the numbers are written in the order they are heard, 4 − 20. Round 3 is the one where that order is right.
Sidekick.game(Sidekick.shell({
  shell: "wrapparty",
  title: "Wrap Party: What Is On First?",
  emoji: "🎀",
  premise: "Dress the mummies for the dance. Linen goes on, and a hungry moth eats some off again!",
  outro: "Subtract 4 from 20 is 20 − 4. Write what is there first, then what comes off.",
  hint: "Something has to be on Mimi before the moth can eat. Which part of the card is that?",
  tag: "writes_subtract_from_as_heard",
  rounds: [
    { kind: "dress", card: "Subtract 4 from 20.", on: "20", off: "4", rolls: [4, 20] },
    { kind: "dress", card: "6 less than 4 times 5.", on: "4 × 5", off: "6", rolls: [6, 4, 5] },
    { kind: "dress", card: "Multiply 9 by 2, then subtract 5.", on: "2 × 9", off: "5", rolls: [9, 2, 5], heard: true, tag: "turns_every_subtraction_round" },
    { kind: "dress", card: "Subtract 3 from 15, then multiply by 2.", on: "15", off: "3", then: 2, rolls: [3, 15, 2] },
    { alt: [
      { kind: "dress", card: "15 less than 40.", on: "40", off: "15", rolls: [15, 40] },
      { kind: "dress", card: "Multiply 3 by 6, then subtract 4.", on: "3 × 6", off: "4", rolls: [3, 6, 4], heard: true, tag: "turns_every_subtraction_round" },
      { kind: "dress", card: "Subtract 8 from 14, then multiply by 3.", on: "14", off: "8", then: 3, rolls: [8, 14, 3] }
    ] }
  ],
  spares: [
    { kind: "dress", card: "Subtract 7 from 18.", on: "18", off: "7", rolls: [7, 18] },
    { kind: "dress", card: "9 less than 24.", on: "24", off: "9", rolls: [9, 24] },
    { kind: "dress", card: "4 less than 3 times 7.", on: "3 × 7", off: "4", rolls: [4, 3, 7] },
    { kind: "dress", card: "Subtract 10 from 2 times 11.", on: "2 × 11", off: "10", rolls: [10, 2, 11] },
    { kind: "dress", card: "Multiply 6 by 3, then subtract 7.", on: "3 × 6", off: "7", rolls: [6, 3, 7], heard: true, tag: "turns_every_subtraction_round" },
    { kind: "dress", card: "Double 13, then take away 9.", on: "2 × 13", off: "9", rolls: [13, 2, 9], heard: true, tag: "turns_every_subtraction_round" },
    { kind: "dress", card: "Subtract 5 from 12, then multiply by 4.", on: "12", off: "5", then: 4, rolls: [5, 12, 4] },
    { kind: "dress", card: "Take 6 from 17, then multiply by 2.", on: "17", off: "6", then: 2, rolls: [6, 17, 2] }
  ]
}));
