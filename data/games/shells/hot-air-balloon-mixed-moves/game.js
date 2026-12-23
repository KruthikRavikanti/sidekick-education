// Hot Air Balloon: Mixed Moves. Skill 7.NS.A.1-5.
// Adding and subtracting signed numbers when the two are mixed: one round adds a negative, the next takes a negative away, so the child has to read both signs instead of running one rule.
// The known slip: using 'two negatives make a positive' when adding
Sidekick.game(Sidekick.shell({
  shell: "balloon",
  title: "Hot Air Balloon: Mixed Moves",
  emoji: "🎈",
  premise: "Plus or minus, heat or sandbags. Read the sign twice, then load the basket.",
  outro: "Adding a negative goes down. Taking a negative away goes up.",
  hint: "Is it add or take away? Is the number heat or sandbags? Do just that.",
  tag: "two_negatives_always_make_a_positive",
  rounds: [
    { heat: 3, bags: 5, op: "+", n: -4, trap: 2 },
    { heat: 2, bags: 6, op: "−", n: -3, trap: -7 },
    { heat: 6, bags: 1, op: "+", n: -8, trap: 3 },
    { heat: 5, bags: 7, op: "−", n: 4, trap: 2 },
    { alt: [{ heat: 0, bags: 3, op: "+", n: -6, trap: 3 }, { heat: 4, bags: 7, op: "−", n: -5, trap: -8 }, { heat: 7, bags: 2, op: "+", n: -9, trap: 4 }, { heat: 6, bags: 8, op: "−", n: 5, trap: 3 }, { heat: 2, bags: 5, op: "+", n: -5, trap: 2 }] }
  ],
}));
