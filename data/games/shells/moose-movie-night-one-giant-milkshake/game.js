// Moose Movie Night: One Giant Milkshake. Skill K.NBT.A.1-3. Build a teen number from a ten and ones.
// The slip: only the loose ones are counted, because the full ten is one closed thing (a full ten frame and 5 more, "5").
Sidekick.game(Sidekick.shell({
  shell: "moosemovie",
  title: "Moose Movie Night: One Giant Milkshake",
  emoji: "🥤",
  premise: "Ten moose sit in one tiny car, and more sit on the roof. They all share one giant milkshake!",
  outro: "Ten and some more make a teen number. The ten counts, even when you can not see it.",
  hint: "The car has 10 in it. Start with 10, then count the ones on the roof.",
  tag: "forgets_the_full_ten",
  rounds: [
    { kind: "shake", more: 4 },
    { kind: "shake", more: 7 },
    { kind: "shake", more: 3, fix: true },
    { kind: "shake", more: 9 },
    { alt: [
      { kind: "shake", more: 6 },
      { kind: "shake", more: 8 },
      { kind: "shake", more: 2 }
    ] }
  ],
  spares: [
    { kind: "shake", more: 5 },
    { kind: "shake", more: 1 }
  ]
}));
