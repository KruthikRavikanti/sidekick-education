// Oven Heat: How Much Hotter? Skill 3.NBT.A.2-2.
// Subtracting 3-digit numbers with regrouping, played on the oven shell with plain numbers instead of clock times.
// Taking the smaller digit from the larger in each column is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "oven",
  kind: "number",
  steps: [1, 10, 100],
  words: { a: "Now", b: "Recipe", unit: "degrees", low: "Not hot enough!", high: "Too hot!" },
  title: "Oven Heat: How Much Hotter?",
  emoji: "🔥",
  premise: "Every recipe needs its own heat. Work out how many degrees to turn the oven up.",
  outro: "To find how much more, subtract. Trade from the next place when a digit is too small.",
  hint: "Subtract the Now number from the Recipe number. If a top digit is smaller, trade from the next place first.",
  tag: "smaller_from_larger",
  rounds: [
    { from: 150, to: 325 },
    { from: 175, to: 350 },
    { from: 268, to: 425 },
    { from: 185, to: 400 },
    { alt: [{ from: 165, to: 350 }, { from: 275, to: 450 }, { from: 138, to: 325 }, { from: 285, to: 500 }] },
  ],
}));
