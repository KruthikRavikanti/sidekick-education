// Nap Time: Start at the Nose. Skill K.MD.A.2-1.
// Line up the starting ends before measuring: the first block goes under the nose, not at the edge of the mat.
// Measuring from the edge (not aligning the start) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "blanket",
  title: "Nap Time: Start at the Nose",
  emoji: "🐱",
  premise: "The pet is not at the edge of the mat! Line the blocks up with its nose first.",
  outro: "Line up the start. Then measure.",
  hint: "Slide the blocks until the first one sits under the nose. Then add to the tail.",
  tag: "starts_at_the_edge",
  rounds: [
    { long: 4, shift: 2, trap: 6 },
    { long: 5, shift: 3, trap: 8 },
    { long: 6, shift: 4, trap: 10 },
    { long: 7, shift: 2, trap: 9 },
    { alt: [{ long: 5, shift: 5, trap: 10 }, { long: 8, shift: 3, trap: 11 }, { long: 6, shift: 1, trap: 7 }, { long: 4, shift: 6, trap: 10 }] },
  ],
}));
