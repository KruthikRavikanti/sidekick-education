// Bug Picnic: One Treat Each. Skill K.CC.B.5-2.
// Counting up to 10 scattered things by marking each one, played as packing one treat for every bug at a picnic.
// Counting one bug twice (7 bugs, "8") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "picnic",
  title: "Bug Picnic: One Treat Each",
  emoji: "🐜",
  premise: "The bugs are hungry! Pack one treat for each bug.",
  outro: "Tap each bug one time. The last number is how many.",
  hint: "Tap a bug to count it. A bug with a number is done.",
  tag: "counts_one_twice",
  rounds: [
    { count: 4, trap: 5 },
    { count: 6, trap: 7 },
    { count: 7, trap: 8 },
    { count: 9, trap: 10 },
    { alt: [{ count: 5, trap: 6 }, { count: 8, trap: 9 }, { count: 10, trap: 11 }, { count: 6, trap: 7 }] },
  ],
}));
