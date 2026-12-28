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
    { name: "hex", tiles: [6, 1, 5], ask: "The red pane broke. What part of the window must we order?" },
    { name: "bars8", tiles: [1, 8, 4], ask: "A ball hit the red pane! What part of the window is it?" },
    { name: "uneven4", tiles: [3, 1, 4], slip: [1, 3], ask: "Careful, the panes are not equal! What part is the red one?" },
    { name: "pie8", tiles: [7, 8, 1], ask: "One slice of the sun window. What part is it?" },
    { alt: [{ name: "uneven6", tiles: [4, 1, 6], slip: [1, 4] }, { name: "uneven8", tiles: [5, 8, 1], slip: [1, 5] }, { name: "uneven6", tiles: [6, 4, 1], slip: [6, 1] }] },
  ],
}));
