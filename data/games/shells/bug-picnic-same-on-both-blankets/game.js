// Bug Picnic: Same on Both Blankets. Skill K.CC.C.6-1.
// Comparing two groups by matching one to one, played as making two bug picnics the same.
// Going by how much space the bugs take up, not how many there are, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "picnic",
  title: "Bug Picnic: Same on Both Blankets",
  emoji: "🐜",
  premise: "Two picnics! Make them the same, so every bug has a partner.",
  outro: "Line them up, one to one. Space does not matter. How many does.",
  hint: "Count the top blanket. Then make yours the same number.",
  tag: "judges_by_space",
  rounds: [
    { match: [5, 7], trap: 8 },
    { match: [6, 3], trap: 5 },
    { match: [4, 6], trap: 7 },
    { match: [7, 9], trap: 10 },
    { alt: [{ match: [5, 8], trap: 9 }, { match: [8, 6], trap: 7 }, { match: [6, 9], trap: 10 }, { match: [3, 5], trap: 6 }] },
  ],
}));
