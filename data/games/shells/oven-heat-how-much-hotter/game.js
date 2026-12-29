// Oven Heat: How Much Hotter? Skill 3.NBT.A.2-2.
// Subtracting 3-digit numbers with regrouping: heat is wood (logs 100, sticks 10, twigs 1). Feed the beaver what the oven has already, burn the rest.
// Taking the smaller digit from the larger in each column is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "oven",
  kind: "number",
  steps: [1, 10, 100],
  words: { a: "Now", b: "Recipe", unit: "degrees", low: "Not hot enough!", high: "Too hot!" },
  title: "Oven Heat: How Much Hotter?",
  emoji: "🔥",
  premise: "The oven is warm. The recipe wants it hotter! Chip the beaver eats the wood you do not need.",
  outro: "To find how much more, subtract. Trade from the next place when a digit is too small.",
  hint: "Too few twigs? Saw one stick into ten twigs. Then feed Chip.",
  tag: "smaller_from_larger",
  rounds: [
    { from: 120, to: 345, trap: 245, tag: "forgets_a_place", why: "120 is one log and two sticks. Chip gets both." },
    { from: 150, to: 325 },
    { from: 268, to: 425 },
    { from: 185, to: 400 },
    { alt: [{ from: 165, to: 350 }, { from: 275, to: 450 }, { from: 138, to: 325 }, { from: 285, to: 500 }] },
  ],
}));
