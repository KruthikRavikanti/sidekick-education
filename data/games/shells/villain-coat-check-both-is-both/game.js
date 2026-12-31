// Villain Coat Check: Both Is Both. Skill 8.SP.A.4-1. Make a two-way table: every total is the ones with both facts plus the ones with only that fact.
// The mistake: the ones with both are left out. 9 with a cape and a cat, 7 with only a cape: "7 capes", when there are 16.
Sidekick.game(Sidekick.shell({
  shell: "villaincheck",
  title: "Villain Coat Check: Both Is Both",
  emoji: "🎩",
  premise: "The gala of villains starts soon. Get a hook ready for each cape and a basket for each cat.",
  outro: "A total counts everybody with that fact, also the ones who have both.",
  hint: "Who brings a cape? The guests with only a cape, and who else?",
  tag: "leaves_out_the_both",
  rounds: [
    { kind: "list", both: 9, cape: 7, cat: 5, none: 4 },
    { kind: "table", both: 6, cape: 11, cat: 9, none: 4 },
    { kind: "list", both: 13, cape: 5, cat: 6, none: 8, thing: "hat" },
    { kind: "part", both: 8, cape: 14, cat: 3, none: 7 },
    { alt: [
      { kind: "part", both: 11, cape: 9, cat: 2, none: 10 },
      { kind: "part", both: 7, cape: 3, cat: 14, none: 6, thing: "hat" },
      { kind: "part", both: 10, cape: 14, cat: 6, none: 0 }
    ] }
  ],
  spares: [
    { kind: "list", both: 8, cape: 4, cat: 10, none: 3 },
    { kind: "list", both: 6, cape: 13, cat: 5, none: 7, thing: "hat" },
    { kind: "table", both: 5, cape: 10, cat: 7, none: 9 },
    { kind: "table", both: 10, cape: 3, cat: 8, none: 6 },
    { kind: "part", both: 12, cape: 9, cat: 11, none: 3 },
    { kind: "part", both: 4, cape: 12, cat: 9, none: 5, thing: "hat" }
  ]
}));
