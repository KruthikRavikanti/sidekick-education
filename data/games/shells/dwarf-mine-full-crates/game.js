// Dwarf Mine: Full Crates. Skill 3.NBT.A.2-1. Ten in a track ride over to the next one.
// The known slip: the crate of ten is left standing.
Sidekick.game(Sidekick.shell({
  shell: "dwarfmine",
  title: "Dwarf Mine: Full Crates",
  emoji: "💎",
  premise: "Tip the carts and hear the gems fall! Ten gems fill a crate.",
  outro: "Ten of one kind make one of the next. Never forget the crate!",
  hint: "Start with the ones. Ten gems? Drag the crate one track to the left.",
  tag: "forgets_the_regrouped_ten",
  cave: "teal",
  rounds: [
    { kind: "add", a: 124, b: 138, trap: 252 },
    { kind: "add", a: 376, b: 458, trap: 724 },
    { kind: "add", a: 538, b: 197, trap: 625 },
    { kind: "add", a: 265, b: 435, trap: 690 },
    { alt: [
      { kind: "add", a: 487, b: 256, trap: 633 },
      { kind: "add", a: 609, b: 294, trap: 893 },
      { kind: "add", a: 358, b: 467, trap: 715 },
    ] },
  ],
}));
