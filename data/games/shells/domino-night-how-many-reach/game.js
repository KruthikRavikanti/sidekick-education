// Domino Night: How Many Reach It? Skill 3.OA.A.2-2. Read 20 / 5 as how many groups of 5 are in 20.
// The known slip: only knowing the sharing meaning, or subtracting.
Sidekick.game(Sidekick.shell({
  shell: "domino",
  title: "Domino Night: How Many Reach It?",
  emoji: "🍞",
  sky: "storm",
  premise: "Each domino covers a few inches when it falls. Take just enough to reach the end!",
  outro: "20 ÷ 5 can ask: how many fives are in 20? There are 4.",
  hint: "Count by the size of one domino until you get there.",
  tag: "subtracts_instead_of_grouping",
  rounds: [
    { kind: "count", to: 20, step: 5, trap: 15 },
    { kind: "count", to: 18, step: 3, trap: 15 },
    { kind: "count", to: 24, step: 6, trap: 18 },
    { kind: "count", to: 16, step: 2, trap: 14 },
    { alt: [
      { kind: "count", to: 24, step: 4, trap: 20 },
      { kind: "count", to: 21, step: 7, trap: 14 },
      { kind: "count", to: 27, step: 9, trap: 18 }
    ] }
  ],
}));
