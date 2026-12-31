// Skyscraper's Day Off: A Ring for Everyone. Skill 3.OA.B.5-2. 3 × 5 × 2: do any two numbers first, then that whole amount as many times as the third says.
// The mistake: the last number is only added (3 × 5 × 2 becomes 15 + 2 = 17).
Sidekick.game(Sidekick.shell({
  shell: "dayoff",
  title: "Skyscraper's Day Off: A Ring for Everyone",
  emoji: "🛟",
  time: "sunset",
  premise: "The skyscraper wants to swim, with everybody inside! Tie ropes of swim rings, one ring for each friend.",
  outro: "Any two numbers can go first. The last one says how many whole ropes.",
  hint: "Your rope is for one group. How many groups like that live there?",
  tag: "adds_the_last_number",
  rounds: [
    { kind: "swim", nums: [3, 5, 2] },
    { kind: "swim", nums: [2, 4, 5] },
    { kind: "twins", nums: [2, 3, 4] },
    { kind: "swim", nums: [3, 4, 3], done: true, ask: "3 × 4 × 3 friends. Seal tied a rope and says he is done. Mend it!" },
    { alt: [
      { kind: "swim", nums: [2, 6, 5] },
      { kind: "swim", nums: [4, 5, 4] },
      { kind: "swim", nums: [2, 7, 5] }
    ] }
  ],
  spares: [
    { kind: "swim", nums: [3, 3, 5] },
    { kind: "swim", nums: [2, 5, 4], done: true, ask: "2 × 5 × 4 friends. Seal tied a rope and says he is done. Mend it!" },
    { kind: "swim", nums: [4, 4, 2] },
    { kind: "swim", nums: [3, 6, 2] },
    { kind: "twins", nums: [2, 5, 5] },
    { kind: "twins", nums: [3, 2, 3] }
  ]
}));
