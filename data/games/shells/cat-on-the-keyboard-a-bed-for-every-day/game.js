// Cat on the Keyboard: A Bed for Every Day. Skill 6.SP.B.4-1. Make a dot plot: one dot for each piece of data, over its number.
// The mistake: one dot for each different number, so 3, 4, 4, 5, 5, 5, 7 gets four dots.
Sidekick.game(Sidekick.shell({
  shell: "napcat",
  title: "Cat on the Keyboard: A Bed for Every Day",
  emoji: "🐈",
  premise: "Steve never uses a bed twice. Build a cat tree with a bed for each day, or he sleeps on your keyboard.",
  outro: "A dot plot has one dot for each piece of data. A number that comes three times gets three dots.",
  hint: "Go day by day. Does this day have a bed of its own?",
  tag: "one_dot_for_each_number",
  rounds: [
    { kind: "tree", days: [3, 4, 4, 5, 5, 5, 7] },
    { kind: "tree", days: [6, 2, 3, 2, 6, 6, 4], fix: true, hint: "Go day by day. Does this day have a bed of its own?" },
    { kind: "tree", what: "hours", step: 0.5, days: [12.5, 14, 13, 14, 12.5, 14, 13.5, 14], hint: "Count the days first. That is how many beds you need." },
    { kind: "tree", what: "socks", days: [0, 3, 1, 0, 0, 5, 1, 3, 0], hint: "A day with 0 socks is a day too." },
    { alt: [
      { kind: "tree", days: [7, 5, 8, 7, 9, 7, 5] },
      { kind: "tree", days: [1, 4, 1, 1, 6, 4, 1] },
      { kind: "tree", days: [2, 2, 5, 3, 2, 5, 2, 2] }
    ] }
  ],
  spares: [
    { kind: "tree", days: [4, 6, 4, 8, 6, 4] },
    { kind: "tree", days: [3, 1, 3, 3, 2, 1, 5], fix: true },
    { kind: "tree", what: "hours", step: 0.5, days: [11, 12.5, 11, 12, 11, 12.5] },
    { kind: "tree", what: "socks", days: [2, 0, 4, 2, 2, 0, 3, 2] }
  ]
}));
