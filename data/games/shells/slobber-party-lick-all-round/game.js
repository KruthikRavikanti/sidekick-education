// Slobber Party: Lick All Round. Skill K.CC.B.5-1. Counting up to 20 things in a ring or in two rows round a table.
// The mistake: goes past the first one and counts it again (a ring of 9, "10"). Here the first guest is licked twice.
Sidekick.game(Sidekick.shell({
  shell: "slobberparty",
  title: "Slobber Party: Lick All Round",
  emoji: "🐶",
  premise: "Mop the dog loves his guests. Everybody gets one lick! How many biscuits does he need?",
  outro: "Mark the one you count first. When you are back there, stop.",
  hint: "Put the hat on one. Start there and go round.",
  tag: "goes_round_again",
  rounds: [
    { job: "ring", n: 9, who: "cat" },
    { job: "rows", n: 12, who: "pig" },
    { job: "ring", n: 13, who: "mouse" },
    { job: "ring", n: 16, who: "frog" },
    { alt: [
      { job: "ring", n: 14, who: "bear" },
      { job: "ring", n: 15, who: "chick" },
      { job: "ring", n: 17, who: "bunny" }
    ] }
  ],
  spares: [
    { job: "ring", n: 7, who: "pig" },
    { job: "ring", n: 11, who: "chick" },
    { job: "ring", n: 10, who: "bear" },
    { job: "rows", n: 18, who: "mouse" },
    { job: "rows", n: 20, who: "cat" }
  ]
}));
