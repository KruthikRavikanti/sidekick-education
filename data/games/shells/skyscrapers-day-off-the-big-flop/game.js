// Skyscraper's Day Off: The Big Flop. Skill 3.OA.B.5-1. 6 × 4 and 4 × 6 are the same tower, standing and lying down.
// The mistake: when the two numbers trade places, the digits of the answer trade places too (6 × 4 = 24, so 4 × 6 = 42).
Sidekick.game(Sidekick.shell({
  shell: "dayoff",
  title: "Skyscraper's Day Off: The Big Flop",
  emoji: "🏢",
  time: "noon",
  premise: "A tired skyscraper takes a day at the beach. Pull it over, and everybody inside gets an ice cream!",
  outro: "Turn the tower, and every window is still there. 6 × 4 = 4 × 6.",
  hint: "Nobody moved in and nobody moved out. Which fact is the same tower?",
  tag: "answer_turned_around_too",
  rounds: [
    { kind: "flop", from: [6, 4] },
    { kind: "up", from: [3, 9] },
    { kind: "signs", from: [7, 5], old: [[7, 6], [5, 4]] },
    { kind: "signs", from: [4, 7], old: [[4, 8], [6, 7]] },
    { alt: [
      { kind: "signs", from: [14, 3], old: [[14, 2], [13, 3]], towel: true },
      { kind: "signs", from: [9, 7], old: [[9, 6], [8, 7]], towel: true },
      { kind: "signs", from: [8, 6], old: [[8, 5], [7, 6]], towel: true }
    ] }
  ],
  spares: [
    { kind: "signs", from: [8, 4], old: [[8, 3], [7, 4]] },
    { kind: "signs", from: [6, 9], old: [[6, 8], [7, 9]] },
    { kind: "flop", from: [7, 5], towel: true },
    { kind: "up", from: [4, 7] },
    { kind: "flop", from: [5, 3] },
    { kind: "flop", from: [8, 4] },
    { kind: "up", from: [2, 8] },
    { kind: "up", from: [6, 9] },
    { kind: "flop", from: [12, 3], towel: true },
    { kind: "flop", from: [9, 5], towel: true }
  ]
}));
