// Space Junk Sort: Which Has Most?. Skill K.MD.B.3-3.
// Ordering categories by count: after sorting, the child taps the bin that holds the most.
// The known slip: picking the bin that looks fullest without counting
Sidekick.game(Sidekick.shell({
  shell: "junk",
  title: "Space Junk Sort: Which Has Most?",
  emoji: "🤖",
  premise: "Sort the junk, then find the bin with the most pieces!",
  outro: "Count them. Big pieces still count as one.",
  hint: "Touch and count each piece in a bin. Do not go by how full it looks.",
  tag: "goes_by_how_full_it_looks",
  rounds: [
    { items: ["star red big", "ring blue", "ring blue", "star red big", "ring blue", "ring blue"], by: "shape", most: true, trap: { most: 1 } },
    { items: ["cube green", "bolt yellow big", "cube green", "cube green", "bolt yellow big", "cube green", "bolt yellow big"], by: "shape", most: true, trap: { most: 2 } },
    { items: ["star red", "ring blue big", "bolt green", "star red", "ring blue big", "star red", "bolt green", "star red"], by: "shape", most: true, trap: { most: 2 } },
    { items: ["cube red big", "star blue", "ring blue", "cube red big", "star blue", "bolt blue", "ring red big", "bolt blue"], by: "color", most: true, trap: { most: 1 } },
    { alt: [{ items: ["bolt green big", "star yellow", "star yellow", "bolt green big", "star yellow", "bolt green big", "star yellow"], by: "shape", most: true, trap: { most: 1 } }, { items: ["ring blue", "cube red big", "ring blue", "ring blue", "cube red big", "ring blue", "cube red big", "ring blue"], by: "color", most: true, trap: { most: 2 } }, { items: ["star green", "cube yellow big", "bolt blue", "star green", "cube yellow big", "star green", "bolt blue", "star green"], by: "shape", most: true, trap: { most: 2 } }] },
  ],
}));
