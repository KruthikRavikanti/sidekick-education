// Wobble Wash: Hats On, Whoosh! Skill 2.MD.D.10-1. Every number has its own line on an even scale: 3, 5 and 8 go to lines 3, 5 and 8.
// The slip: only the numbers of the list get a line, so 3, 5 and 8 land on lines 1, 2 and 3.
Sidekick.game(Sidekick.shell({
  shell: "wobblewash",
  title: "Wobble Wash: Hats On, Whoosh!",
  emoji: "🎩",
  premise: "The tube men show how many animals were washed. Hang their hats where the heads will come!",
  outro: "Every number has its own line on a graph, also the ones nobody has.",
  hint: "Start at 0 and count every line, also the empty ones.",
  tag: "scale_skips_numbers",
  rounds: [
    { kind: "hats", list: { pig: 3, dog: 5, duck: 8 } },
    { kind: "hats", list: { cow: 6, frog: 2, hen: 9 } },
    { kind: "hats", list: { cat: 5, bear: 8, sheep: 3, pig: 7 }, show: "tally" },
    { kind: "hats", list: { mouse: 9, cow: 4, dog: 0, frog: 6 } },
    { alt: [
      { kind: "hats", list: { duck: 7, cat: 4, hen: 10, bear: 2 } },
      { kind: "hats", list: { sheep: 9, mouse: 3, pig: 6, cow: 8 } },
      { kind: "hats", list: { frog: 5, dog: 10, bear: 7, duck: 4 } }
    ] }
  ],
  spares: [
    { kind: "hats", list: { hen: 4, sheep: 7, cat: 6 } },
    { kind: "hats", list: { bear: 9, pig: 2, mouse: 5 } },
    { kind: "hats", list: { dog: 6, duck: 3, cow: 10, cat: 8 }, show: "tally" },
    { kind: "hats", list: { frog: 7, hen: 0, sheep: 5, mouse: 9 } }
  ]
}));
