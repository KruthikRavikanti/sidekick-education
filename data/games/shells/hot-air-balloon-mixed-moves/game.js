// Hot Air Balloon: Mixed Moves. Skill 7.NS.A.1-5.
// Adding and subtracting signed decimals when the two are mixed: one round adds a negative, the next takes a negative away, so the child has to read both signs instead of running one rule.
// Every little balloon is +0.5 and every sandbag −0.5. The numbers below count balloons and bags, so n: -5 is shown as −2.5.
// The known slip: using 'two negatives make a positive' when adding
Sidekick.game(Sidekick.shell({
  shell: "balloon",
  title: "Hot Air Balloon: Mixed Moves",
  emoji: "🎈",
  premise: "Now every balloon and every sandbag counts for 0.5. Read both signs, then find the right door.",
  outro: "Adding a negative goes down. Taking a negative away goes up.",
  hint: "Put on or take off? Little balloons or sandbags? Do just that.",
  each: 0.5,
  tag: "two_negatives_always_make_a_positive",
  rounds: [
    { heat: 3, bags: 5, op: "+", n: -5, trap: 3 },
    { heat: 2, bags: 6, op: "−", n: -3, trap: -7 },
    { heat: 6, bags: 1, op: "+", n: -8, trap: 3 },
    { heat: 5, bags: 7, op: "−", n: 3, trap: 1 },
    { alt: [{ heat: 0, bags: 3, op: "+", n: -6, trap: 3 }, { heat: 4, bags: 7, op: "−", n: -5, trap: -8 }, { heat: 7, bags: 2, op: "+", n: -9, trap: 4 }, { heat: 6, bags: 8, op: "−", n: 5, trap: 3 }, { heat: 2, bags: 5, op: "+", n: -5, trap: 2 }] }
  ],
}));
