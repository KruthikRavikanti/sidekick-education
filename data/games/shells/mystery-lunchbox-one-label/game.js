// Mystery Lunchbox: One Label. Skill 6.EE.A.3-2.
// Combining like terms as packing one tray for two orders: the child carries boxes (x) and loose treats to their own lanes, so 2x + 3 and x + 2 become 3x + 5. From round 3 on the orders are only written down.
// The known slip: adding unlike terms, so everything gets counted as boxes and 2x + 3 and x + 2 become 8x
Sidekick.game(Sidekick.shell({
  shell: "lunchbox",
  title: "Mystery Lunchbox: One Label",
  emoji: "🎁",
  premise: "Two gulls, two orders, ONE tray. How many boxes, and how many loose ones?",
  outro: "Boxes go with boxes. Loose ones go with loose ones.",
  hint: "Count all the boxes first. Then count all the loose ones.",
  tag: "adds_unlike_terms",
  rounds: [
    { trays: [[2, 3], [1, 2]], trap: [8, 0] },
    { trays: [[1, 4], [2, 0]], trap: [7, 0] },
    { trays: [[3, 1], [1, 1]], trap: [6, 0] },
    { trays: [[2, 2], [2, 3]], trap: [9, 0] },
    { alt: [{ trays: [[1, 2], [1, 3], [1, 0]], trap: [8, 0] }, { trays: [[3, 2], [2, 2]], trap: [9, 0] }, { trays: [[2, 0], [1, 5]], trap: [8, 0] }, { trays: [[1, 1], [3, 3]], trap: [8, 0] }] }
  ],
}));
