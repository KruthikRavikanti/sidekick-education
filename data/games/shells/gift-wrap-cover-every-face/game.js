// Gift Wrap: Cover Every Face. Skill 6.G.A.4-2.
// Surface area from a net: the box lies flat as six faces in three pairs, and the child cuts a sheet of paper to the size of every face; the sheets land on the net and it folds up into a box.
// The known slip: finding how much fits inside (long × wide × tall) instead of covering the outside
Sidekick.game(Sidekick.shell({
  shell: "giftwrap",
  title: "Gift Wrap: Cover Every Face",
  emoji: "🎁",
  premise: "These gifts are alive, and they want to stay a surprise. Cut paper for every side of the box.",
  outro: "Surface area is all 6 faces added up.",
  hint: "How big is each side? Every side has a twin, so there are 3 pairs.",
  tag: "finds_volume_instead",
  rounds: [
    { box: [3, 2, 1], trap: 6 },
    { box: [4, 3, 2], trap: 24 },
    { box: [2, 2, 5], trap: 20 },
    { box: [3, 3, 3], trap: 27 },
    { alt: [{ box: [5, 2, 1], trap: 10 }, { box: [4, 2, 2], trap: 16 }, { box: [3, 3, 2], trap: 18 }, { box: [5, 3, 1], trap: 15 }, { box: [4, 4, 1], trap: 16 }] }
  ],
}));
