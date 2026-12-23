// Level the Towers: The Middle One. Skill 6.SP.B.5-3.
// The median as the middle tower once they stand in order: the child taps the towers from shortest to tallest to line them up and the crown lands on the middle one.
// The known slip: taking the middle of the row as it stands, without putting the heights in order first
Sidekick.game(Sidekick.shell({
  shell: "towers",
  title: "Level the Towers: The Middle One",
  emoji: "🧱",
  premise: "Which tower is the middle one? Line them up first, shortest to tallest!",
  outro: "The median is the middle one AFTER you put them in order.",
  hint: "Which tower is the shortest one still waiting? Tap that one next.",
  tag: "median_without_ordering",
  rounds: [
    { line: [5, 2, 8] },
    { line: [4, 7, 1, 9, 3] },
    { line: [6, 2, 9, 4, 7] },
    { line: [3, 8, 1, 5, 6] },
    { alt: [{ line: [7, 2, 5, 9, 1, 4, 8] }, { line: [2, 9, 4, 6, 1, 8, 3] }, { line: [8, 1, 3, 6, 9] }, { line: [5, 9, 2, 7, 4, 1, 6] }] }
  ],
}));
