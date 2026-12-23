// Gift Wrap: Cover Every Face. Skill 6.G.A.4-2.
// Surface area from a net: the box is laid out flat as six faces in three pairs and the child buys one paper square for every square on the outside.
// The known slip: finding how much fits inside (long × wide × tall) instead of covering the outside
Sidekick.game(Sidekick.shell({
  shell: "giftwrap",
  title: "Gift Wrap: Cover Every Face",
  emoji: "🎁",
  premise: "Wrap the gifts! Paper is sold by the square. Buy just enough to cover the whole box.",
  outro: "Surface area is all 6 faces added up.",
  hint: "Lay the box out flat. How big is each face? There are 3 pairs.",
  tag: "finds_volume_instead",
  rounds: [
    { box: [3, 2, 1], trap: 6 },
    { box: [4, 3, 2], trap: 24 },
    { box: [2, 2, 5], trap: 20 },
    { box: [3, 3, 3], trap: 27 },
    { alt: [{ box: [5, 2, 1], trap: 10 }, { box: [4, 2, 2], trap: 16 }, { box: [3, 3, 2], trap: 18 }, { box: [5, 3, 1], trap: 15 }, { box: [4, 4, 1], trap: 16 }] }
  ],
}));
