// Dwarf Mine: Smash the Big Ones. Skill 4.NBT.B.4-2. Smash one bigger gem to get ten smaller ones.
// The known slip: taking the small digit from the big one, whatever the order.
Sidekick.game(Sidekick.shell({
  shell: "dwarfmine",
  title: "Dwarf Mine: Smash the Big Ones",
  emoji: "🔨",
  premise: "The dwarfs came to load gems. Track empty? Smash a bigger gem!",
  outro: "Too few? Smash one bigger gem into ten. Zeros take more than one smash.",
  hint: "Look left for the closest track with gems. Smash from there.",
  tag: "regroups_across_zeros",
  cave: "ice",
  rounds: [
    { kind: "take", a: 4352, b: 1238, trap: 3126 },
    { kind: "take", zeros: 1, a: 7000, b: 2846, trap: 5846 },
    { kind: "take", zeros: 1, a: 60005, b: 23478, trap: 43473 },
    { kind: "take", zeros: 1, a: 5020, b: 1764, trap: 4744 },
    { alt: [
      { kind: "take", zeros: 1, a: 8003, b: 3457, trap: 5454 },
      { kind: "take", zeros: 1, a: 40200, b: 16085, trap: 36285 },
      { kind: "take", zeros: 1, a: 9010, b: 4586, trap: 5576 },
    ] },
  ],
}));
