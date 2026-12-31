// Baby Beards: Level, Please! Skill 2.OA.A.1-4. A number sentence with a ? for the unknown: ? + 15 = 38.
// The mistake: the word longer or more always means plus. "38, that is 15 longer than Ruby's" becomes 38 + 15 = ?.
Sidekick.game(Sidekick.shell({
  shell: "babybeards",
  title: "Baby Beards: Level, Please!",
  emoji: "📷",
  sky: "evening",
  premise: "The parrot only takes a photo when both beards hang level. Who needs the hair piece?",
  outro: "Ask who is longer, not which word you hear. The ? is for what nobody told us.",
  hint: "Who has the shorter beard? That one needs the hair piece.",
  tag: "more_always_means_plus",
  rounds: [
    { kind: "than", n: 38, d: 15 },
    { kind: "under", n: 27, d: 14, who: 1 },
    { kind: "grew", n: 52, d: 20 },
    { kind: "than", n: 64, d: 25, who: 1, find: true },
    { alt: [
      { kind: "under", n: 45, d: 18, find: true },
      { kind: "than", n: 63, d: 34, who: 1, find: true },
      { kind: "than", n: 58, d: 22, find: true }
    ] }
  ],
  spares: [
    { kind: "than", n: 42, d: 11, who: 1 },
    { kind: "than", n: 70, d: 24, find: true },
    { kind: "than", n: 60, d: 12, find: true },
    { kind: "under", n: 35, d: 22 },
    { kind: "under", n: 48, d: 16, who: 1, find: true },
    { kind: "grew", n: 47, d: 13, who: 1 },
    { kind: "grew", n: 55, d: 30, find: true }
  ]
}));
