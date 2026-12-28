// Stained Glass: Name the Pane. Skill 3.G.A.2-2. Name each part as a unit fraction of the whole.
// The known slip: naming a part by how many parts there are, not by its size.
Sidekick.game(Sidekick.shell({
  shell: "stainedglass",
  title: "Stained Glass: Name the Pane",
  emoji: "🏷️",
  premise: "Every pane needs a name plate. Stamp copies of the red pane. How many fill the window?",
  outro: "8 equal parts: each one is 1/8 of the whole.",
  hint: "Fill the window with copies. The number of copies goes at the bottom.",
  tag: "names_the_part_by_the_count",
  hall: "amber",
  rounds: [
    { name: "hex", tiles: [6, 1, 5] },
    { name: "bars8", tiles: [1, 8, 4] },
    { name: "uneven4", tiles: [3, 1, 4], slip: [1, 3] },
    { name: "pie8", tiles: [7, 8, 1] },
    { alt: [{ name: "uneven6", tiles: [4, 1, 6], slip: [1, 4] }, { name: "uneven8", tiles: [5, 8, 1], slip: [1, 5] }, { name: "uneven6", tiles: [6, 4, 1], slip: [6, 1] }] },
  ],
}));
