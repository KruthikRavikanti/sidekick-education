// Ladybug Spots: A New Way. Skill K.OA.A.3-2.
// Several ways to split the same number: both wings start empty and both can be given spots.
// The known slip: making two parts that do not add up to the number
Sidekick.game(Sidekick.shell({
  shell: "ladybug",
  title: "Ladybug Spots: A New Way",
  emoji: "🐞",
  premise: "Both wings are empty! Make the number, then make it a new way.",
  outro: "A number can be split in more than one way.",
  hint: "Move one spot from one wing to the other. It is still the same number in all!",
  tag: "parts_do_not_make_the_whole",
  rounds: [
    { split: 5, trap: [3, 3] },
    { split: 5, trap: [2, 2] },
    { split: 6, trap: [4, 3] },
    { split: 6, trap: [3, 2] },
    { alt: [{ split: 7, trap: [4, 4] }, { split: 8, trap: [5, 4] }, { split: 7, trap: [3, 3] }, { split: 8, trap: [4, 3] }] },
  ],
}));
