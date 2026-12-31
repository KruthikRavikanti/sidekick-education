// Villain Coat Check: The 100% Limo. Skill 8.SP.A.4-2. Relative frequencies: 12 of the 20 with a cape have a cat (60%), 4 of the 10 without one (40%), so cats go with capes.
// The mistake: the percent is taken of the other group. 12 of the 16 cats is 75%, but that is about cats, not about guests with a cape.
Sidekick.game(Sidekick.shell({
  shell: "villaincheck",
  title: "Villain Coat Check: The 100% Limo",
  emoji: "🐈",
  premise: "The gala is over. Give everybody in the two limos equal room, then print the headline.",
  outro: "Take the percent of the group you talk about. Then compare the percents, not the counts.",
  hint: "The whole limo is one group. How many guests are in it, and how many of them have it?",
  tag: "percent_of_the_other_group",
  rounds: [
    { kind: "limo", both: 12, cape: 8, cat: 4, none: 6 },
    { kind: "limo", both: 8, cape: 12, cat: 8, none: 2 },
    { kind: "limo", both: 9, cape: 6, cat: 3, none: 2, thing: "hat" },
    { kind: "limo", both: 6, cape: 14, cat: 4, none: 1 },
    { alt: [
      { kind: "limo", both: 9, cape: 3, cat: 6, none: 14 },
      { kind: "limo", both: 6, cape: 9, cat: 6, none: 2, thing: "hat" },
      { kind: "limo", both: 12, cape: 3, cat: 8, none: 8 }
    ] }
  ],
  spares: [
    { kind: "limo", both: 6, cape: 6, cat: 4, none: 12 },
    { kind: "limo", both: 9, cape: 11, cat: 3, none: 2, thing: "hat" },
    { kind: "limo", both: 8, cape: 12, cat: 2, none: 3 }
  ]
}));
