// Gnome Mower: Bees Know Where. Skill 5.NF.B.6-2. A model for a fraction of a fraction: only where both meet.
// The known slip: counting every part that has any color. For 2/3 of 3/4 that child says 11/12.
Sidekick.game(Sidekick.shell({
  shell: "gnomemower",
  title: "Gnome Mower: Bees Know Where",
  emoji: "🐝",
  premise: "Flowers need short grass and water. Mow, water, then put a bee on every part where flowers will come.",
  outro: "{2/3} of {3/4} is only the part where both meet: {6/12}.",
  hint: "Is this part mowed? Is it wet too? A bee needs both.",
  tag: "counts_every_colored_square",
  rounds: [
    { kind: "bloom", mow: [3, 4], water: [2, 3] },
    { kind: "bloom", mow: [3, 5], water: [1, 2] },
    { kind: "bloom", mow: [2, 5], water: [1, 3] },
    { kind: "bloom", mow: [1, 2], water: [3, 4] },
    { alt: [
      { kind: "bloom", mow: [4, 5], water: [2, 3] },
      { kind: "bloom", mow: [5, 6], water: [1, 2] },
      { kind: "bloom", mow: [2, 3], water: [2, 3] }
    ] }
  ],
  spares: [
    { kind: "bloom", mow: [1, 4], water: [2, 3] },
    { kind: "bloom", mow: [1, 3], water: [1, 2] },
    { kind: "bloom", mow: [3, 4], water: [3, 5] }
  ]
}));
