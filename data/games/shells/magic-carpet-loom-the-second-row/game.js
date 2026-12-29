// Magic Carpet Loom: The Second Row. Skill 5.NBT.B.5-1. The written way to multiply is two strips of one carpet: the ones rows and the tens rows.
// The known slip: forgets the zero in the second row (694 for 347 × 20).
Sidekick.game(Sidekick.shell({
  shell: "carpetloom",
  title: "Magic Carpet Loom: The Second Row",
  emoji: "🪡",
  premise: "Big carpets, big numbers! Set the reels for each row and watch the carpet fill up.",
  outro: "The second row counts tens, so it starts with a zero.",
  hint: "The second row counts tens. Put a 0 in the ones first.",
  tag: "no_placeholder_zero",
  sky: "day",
  rounds: [
    { rows: [213, 12] },
    { rows: [347, 26], hint: "Start with 0 ones. Then 347 × 2 is 694." },
    { rows: [508, 43], hint: "0 ones. Then 508 × 4 is 2,032." },
    { rows: [164, 35], both: true, hint: "First 164 × 5. Then 0 ones, and 164 × 3." },
    { alt: [{ rows: [236, 47], both: true }, { rows: [405, 28], both: true }, { rows: [318, 26], both: true }] },
  ],
}));
