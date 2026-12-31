// Sync or Swim: Buses and Bikes. Skill 6.EE.B.7-3. Write and solve a one-step equation from a story.
// The mistake: 6 equal buses written as b + 6, one bus and 6 more people.
Sidekick.game(Sidekick.shell({
  shell: "syncorswim",
  title: "Sync or Swim: Buses and Bikes",
  emoji: "🚲",
  premise: "The gentlemen are on their way to the pool. Build the story on the road, and the equation writes itself.",
  outro: "6 equal buses are 6b. One bus and 6 more people are b + 6. The story tells which.",
  hint: "What does the first number count: buses, or people?",
  tag: "one_group_and_some_more",
  rounds: [
    { kind: "ride", by: "bus", groups: 6, all: 24 },
    { kind: "ride", by: "bus", bikes: 6, all: 24, tag: "every_number_is_groups", hint: "Same numbers, new story. How many buses are in it?" },
    { kind: "ride", by: "boat", groups: 4, all: 36, ask: "36 swimmers fill 4 boats, the same number in each. How many in one?" },
    { kind: "ride", by: "van", bikes: 5, all: 20, tag: "every_number_is_groups", ask: "5 come by bike, everybody else in one van. 20 in all. How many in the van?" },
    { alt: [
      { kind: "ride", by: "taxi", groups: 8, all: 32, ask: "All 32 swimmers share 8 taxis equally. How many in one taxi?" },
      { kind: "ride", by: "bus", groups: 3, all: 39, ask: "3 buses are equally full. Together they bring 39 swimmers. How many in one?" },
      { kind: "ride", by: "taxi", bikes: 8, all: 32, tag: "every_number_is_groups", ask: "8 swimmers come by bike, all others in one taxi. 32 in all. How many in the taxi?" }
    ] }
  ],
  spares: [
    { kind: "ride", by: "van", groups: 4, all: 28 },
    { kind: "ride", by: "taxi", groups: 6, all: 18, ask: "18 swimmers share 6 taxis equally. How many in one taxi?" },
    { kind: "ride", by: "boat", groups: 7, all: 35 },
    { kind: "ride", by: "boat", groups: 5, all: 40, ask: "Every boat carries the same crew. 5 boats land 40 swimmers. How many in one?" },
    { kind: "ride", by: "boat", bikes: 4, all: 16, tag: "every_number_is_groups" },
    { kind: "ride", by: "taxi", bikes: 7, all: 14, tag: "every_number_is_groups", ask: "7 come by bike, the others squeeze into one taxi. 14 in all. How many in it?" }
  ]
}));
