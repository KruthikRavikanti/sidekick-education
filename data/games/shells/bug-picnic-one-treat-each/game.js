// Bug Picnic: One Treat Each. Skill K.CC.B.5-2.
// Counting up to 10 scattered things by marking each one, played as one treat and then one seat for every bug at a picnic.
// Counting one bug twice (7 bugs, "8") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "picnic",
  title: "Bug Picnic: One Treat Each",
  emoji: "🐜",
  premise: "The bugs are hungry! One treat for each. Then they all ride home on Wiggle the caterpillar.",
  outro: "Give each bug one number. The last number is how many.",
  hint: "A bug with a treat is done. Go to the next one.",
  tag: "counts_one_twice",
  rounds: [
    { count: 4, trap: 5 },
    { count: 6, trap: 7 },
    { count: 7, trap: 8 },
    { count: 9, trap: 10 },
    { alt: [{ count: 5, trap: 6 }, { count: 8, trap: 9 }, { count: 10, trap: 11 }, { count: 6, trap: 7 }] },
  ],
}));
