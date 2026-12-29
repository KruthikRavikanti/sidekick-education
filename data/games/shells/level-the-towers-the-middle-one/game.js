// Level the Towers: The Middle One. Skill 6.SP.B.5-3.
// The median as the middle tower once they stand in order: the child carries the beavers into a line, shortest to tallest, and crowns the middle one. Then the ends sit down in pairs until one is left.
// The known slip: taking the middle of the row as it stands, without putting the heights in order first
Sidekick.game(Sidekick.shell({
  shell: "towers",
  title: "Level the Towers: The Middle One",
  emoji: "👑",
  premise: "The beavers have a parade! Line them up, shortest to tallest, and crown the one in the middle.",
  outro: "The median is the middle one AFTER you put them in order.",
  hint: "Are they in order? Look for one that is too tall for its place, and carry it.",
  tag: "median_without_ordering",
  sky: "parade",
  rounds: [
    { line: [5, 2, 8] },
    { line: [4, 7, 1, 9, 3] },
    { line: [6, 2, 9, 4, 7] },
    { line: [3, 8, 1, 5, 6] },
    { alt: [{ line: [7, 2, 5, 9, 1, 4, 8] }, { line: [2, 9, 4, 6, 1, 8, 3] }, { line: [8, 1, 3, 6, 9] }, { line: [5, 9, 2, 7, 4, 1, 6] }] }
  ],
}));
