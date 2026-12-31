// The Great Soup Race: The One Left Over. Skill 2.OA.C.3-1. Rowers sit in pairs. Odd means one is left over, however many pairs there are.
// The slip: 14 makes 7 pairs, 7 is odd, so 14 is called odd. And 9 makes 4 pairs, so 9 is called even.
Sidekick.game(Sidekick.shell({
  shell: "souprace",
  title: "The Great Soup Race: The One Left Over",
  emoji: "🥁",
  premise: "Boats race through a giant bowl of soup. In an odd crew one rower is left over and plays the drum!",
  outro: "Odd or even is not about how many pairs. Ask: is one left over?",
  hint: "Put the rowers in pairs. Is one left with no partner?",
  tag: "looks_at_the_number_of_pairs",
  rounds: [
    { kind: "drum", crews: [14, 9, 7] },
    { kind: "drum", crews: [6, 13, 12] },
    { kind: "drum", crews: [11, 10, 16, 5] },
    { kind: "drum", crews: [18, 17, 8, 3] },
    { alt: [
      { kind: "drum", crews: [14, 19, 13, 4] },
      { kind: "drum", crews: [10, 15, 20, 9] },
      { kind: "drum", crews: [17, 6, 11, 18] }
    ] }
  ],
  spares: [
    { kind: "drum", crews: [10, 5, 8] },
    { kind: "drum", crews: [15, 18, 13] },
    { kind: "drum", crews: [7, 6, 17] },
    { kind: "drum", crews: [12, 9, 14, 11] },
    { kind: "drum", crews: [6, 20, 19, 5] },
    { kind: "drum", crews: [16, 3, 10, 13] }
  ]
}));
