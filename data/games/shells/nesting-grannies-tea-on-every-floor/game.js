// Nesting Grannies: Tea on Every Floor. Skill 4.OA.C.5-1. Start at 2, multiply by 3: 6, 18, 54.
// The mistake: × 3 is used as + 3, so 5, 8, 11. The shell works out that slip for every trap.
Sidekick.game(Sidekick.shell({
  shell: "nestinggrannies",
  title: "Nesting Grannies: Tea on Every Floor",
  emoji: "👵",
  premise: "Pop a granny open and more grannies hop out. Get the tea tables ready on every floor!",
  outro: "× 3 means three for every single one, each time again.",
  hint: "Every granny upstairs pops. How many hop out of each?",
  tag: "times_rule_used_as_plus",
  rounds: [
    { start: 2, times: 3, terms: 2, hint: "2 grannies, and 3 hop out of each. Then all of those pop too." },
    { start: 3, times: 2, terms: 3, hint: "Each floor has two times as many as the floor above it." },
    { start: 1, times: 4, terms: 2, hint: "Only 1 granny, with 4 inside. Then each of the 4 pops." },
    { start: 4, times: 2, terms: 3, done: true, ask: "4 grannies, rule × 2. The cat laid these tables. Mend them!", hint: "Use × 2 on the newest number, floor after floor." },
    { alt: [{ start: 2, times: 4, terms: 2 }, { start: 1, times: 3, terms: 3 }, { start: 4, times: 3, terms: 2 }] },
  ],
  spares: [
    { start: 5, times: 2, terms: 3 },
    { start: 2, times: 3, terms: 3, done: true, ask: "2 grannies, rule × 3. The cat laid these tables. Mend them!" },
    { start: 3, times: 3, terms: 2 },
    { start: 2, times: 5, terms: 2 },
    { start: 6, times: 2, terms: 3 },
  ],
}));
