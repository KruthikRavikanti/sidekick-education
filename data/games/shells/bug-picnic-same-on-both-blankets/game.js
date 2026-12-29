// Bug Picnic: Same on Both Blankets. Skill K.CC.C.6-1.
// Comparing two groups by matching one to one, played as a bug dance where everybody needs a partner.
// Going by how much space the bugs take up, not how many there are, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "picnic",
  title: "Bug Picnic: Same on Both Blankets",
  emoji: "🐜",
  premise: "The bugs want to dance! Give everybody one partner, so nobody is left over.",
  outro: "Make pairs, one to one. Space does not matter. How many does.",
  hint: "Make pairs. Who has no partner? That one is too many.",
  tag: "judges_by_space",
  rounds: [
    { match: [5, 7], trap: 8 },
    { match: [6, 3], trap: 5 },
    { match: [4, 6], trap: 7 },
    { match: [7, 9], trap: 10 },
    { alt: [{ match: [5, 8], trap: 9 }, { match: [8, 6], trap: 7 }, { match: [6, 9], trap: 10 }, { match: [3, 5], trap: 6 }] },
  ],
}));
