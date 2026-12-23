// Bug Picnic: Big Picnic. Skill K.CC.B.5-1.
// Counting up to 20 things standing in rows, played as packing one treat for every bug at a big picnic.
// Skipping one bug (14 bugs, "13") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "picnic",
  title: "Bug Picnic: Big Picnic",
  emoji: "🐜",
  premise: "So many bugs came! They stand in rows. One treat for each.",
  outro: "Go along each row. Tap every bug one time.",
  hint: "Start at the top row. Tap each bug along the row, then the next row.",
  tag: "skips_one",
  rounds: [
    { count: 11, trap: 10 },
    { count: 14, trap: 13 },
    { count: 16, trap: 15 },
    { count: 19, trap: 18 },
    { alt: [{ count: 12, trap: 11 }, { count: 15, trap: 14 }, { count: 17, trap: 16 }, { count: 18, trap: 17 }, { count: 20, trap: 19 }] },
  ],
}));
