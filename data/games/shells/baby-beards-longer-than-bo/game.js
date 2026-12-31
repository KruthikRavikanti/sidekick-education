// Baby Beards: Longer Than Bo. Skill 2.OA.A.1-3. Two bars that show the story: 15 longer than 23 is 23 and 15 more.
// The mistake: the difference is taken for the amount. "15 longer than Bo's" gives Ruby a beard of 15.
Sidekick.game(Sidekick.shell({
  shell: "babybeards",
  title: "Baby Beards: Longer Than Bo",
  emoji: "👶",
  premise: "Photo day for the baby pirates! Grow Ruby a beard that fits next to Bo's.",
  outro: "15 longer means: just as long, and then 15 more.",
  hint: "Start at the end of Bo's beard.",
  tag: "difference_taken_as_amount",
  rounds: [
    { kind: "longer", a: 23, d: 15 },
    { kind: "shorter", a: 52, d: 18 },
    { kind: "both", all: 62, a: 35, tag: "bars_do_not_match_the_story", hint: "Both beards in one line are the long number." },
    { kind: "longer", a: 36, d: 28 },
    { alt: [
      { kind: "longer", a: 47, d: 26 },
      { kind: "shorter", a: 64, d: 27 },
      { kind: "longer", a: 38, d: 45 }
    ] }
  ],
  spares: [
    { kind: "longer", a: 31, d: 14 },
    { kind: "longer", a: 44, d: 37 },
    { kind: "longer", a: 19, d: 22 },
    { kind: "shorter", a: 75, d: 31 },
    { kind: "shorter", a: 61, d: 25 },
    { kind: "both", all: 74, a: 45, tag: "bars_do_not_match_the_story", hint: "Both beards in one line are the long number." },
    { kind: "both", all: 90, a: 38, tag: "bars_do_not_match_the_story", hint: "Both beards in one line are the long number." }
  ]
}));
