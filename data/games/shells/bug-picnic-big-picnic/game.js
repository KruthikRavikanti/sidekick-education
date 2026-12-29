// Bug Picnic: Big Picnic. Skill K.CC.B.5-1.
// Counting up to 20 things in rows and in a ring: one treat for every bug, then one seat for every bug on the caterpillar.
// Skipping one bug (14 bugs, "13") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "picnic",
  title: "Bug Picnic: Big Picnic",
  emoji: "🐜",
  premise: "So many bugs came! One treat for each. Then everybody rides home on Wiggle the caterpillar.",
  outro: "One bug, one number. The last number is how many.",
  hint: "Go along the row. Every bug gets one treat.",
  tag: "skips_one",
  rounds: [
    { count: 11, as: "rows", trap: 10 },
    { count: 8, as: "ring", trap: 9, tag: "goes_round_again", why: "The first bug has a treat already. Stop there!" },
    { count: 13, as: "ring", trap: 14, tag: "goes_round_again", why: "The first bug has a treat already. Stop there!" },
    { count: 19, trap: 18 },
    { alt: [{ count: 14, as: "ring", trap: 15 }, { count: 16, trap: 15 }, { count: 17, trap: 16 }, { count: 18, trap: 17 }, { count: 20, trap: 19 }] },
  ],
}));
