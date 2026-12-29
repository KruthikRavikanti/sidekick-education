// Dwarf Mine: Line Up the Trains. Skill 4.NBT.B.4-1. Same places under each other, or the sum goes wild.
// The known slip: lining the numbers up on the left.
Sidekick.game(Sidekick.shell({
  shell: "dwarfmine",
  title: "Dwarf Mine: Line Up the Trains",
  emoji: "⛏️",
  premise: "Two trains full of gems! Park the ones over the ones. Then tip!",
  outro: "Ones under ones, tens under tens. Then send the crates over.",
  hint: "Roll the train until its last cart is on the ones track.",
  tag: "misaligns_place_values",
  cave: "lava",
  rounds: [
    { kind: "train", a: 2345, b: 612, start: 1, trap: 8465 },
    { kind: "train", a: 8406, b: 795, start: 2, trap: 16356 },
    { kind: "train", a: 45678, b: 27594, start: 0, trap: 62162 },
    { kind: "train", a: 36050, b: 4975, start: 1, trap: 85800 },
    { alt: [
      { kind: "train", a: 7068, b: 954, start: 2, trap: 16608 },
      { kind: "train", a: 28309, b: 6794, start: 1, trap: 96249 },
      { kind: "train", a: 9580, b: 643, start: 1, trap: 16010 },
    ] },
  ],
}));
