// Rubber Band: One Singer, One Pocket. Skill 7.RP.A.2-4. The dot (4, 10) is 10 tacos for 4 singers, (1, 2.5) is what one gets, (0, 0) is nobody and nothing.
// The slip: goes to 1 singer and keeps the 10. Then all four stuff 10 into their pocket, and the seams go.
Sidekick.game(Sidekick.shell({
  shell: "rubberband",
  title: "Rubber Band: One Singer, One Pocket",
  emoji: "🌮",
  premise: "The band sweater has one snack pocket for every singer. What goes into ONE pocket?",
  outro: "(1, r) says how much there is for ONE. (0, 0) says: nobody there, nothing needed.",
  hint: "How many singers share that food? What is left for one?",
  tag: "keeps_the_total_for_one",
  rounds: [
    { kind: "pocket", dot: [3, 6], want: 1, food: "taco" },
    { kind: "pocket", dot: [4, 10], want: 1, food: "taco" },
    { kind: "pocket", dot: [5, 15], want: 0, food: "donut" },
    { kind: "pocket", dot: [8, 20], want: 1, food: "dollar" },
    { alt: [
      { kind: "pocket", dot: [4, 6], want: 1, food: "donut" },
      { kind: "pocket", dot: [2, 7], want: 1, food: "taco" },
      { kind: "pocket", dot: [6, 42], want: 1, food: "dollar" }
    ] }
  ],
  spares: [
    { kind: "pocket", dot: [6, 18], want: 1, food: "cherry" },
    { kind: "pocket", dot: [6, 3], want: 1, food: "pretzel" },
    { kind: "pocket", dot: [5, 35], want: 1, food: "dollar" },
    { kind: "pocket", dot: [2, 9], want: 1, food: "donut" },
    { kind: "pocket", dot: [4, 12], want: 0, food: "taco" },
    { kind: "pocket", dot: [3, 9], want: 0, food: "pretzel" }
  ]
}));
