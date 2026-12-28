// Constellation: Comet Hops. Skill 5.OA.B.3-1. Make two patterns from two rules.
// The known slip: one rule is used for both.
Sidekick.game(Sidekick.shell({
  shell: "constellation",
  title: "Constellation: Comet Hops",
  emoji: "⭐",
  premise: "Two comets, two rules. Pull each one along by its own rule and let it land!",
  outro: "Each pattern follows its own rule.",
  hint: "Read the sign beside the comet. Every hop of that comet is the same size.",
  tag: "one_rule_for_both",
  rounds: [
    { kind: "hops", a: 3, b: 6, max: 18, trap: 3 },
    { kind: "hops", a: 2, b: 8, max: 24, trap: 2 },
    { kind: "hops", a: 5, b: 4, max: 16, trap: 5 },
    { kind: "hops", a: 1, b: 7, max: 21, trap: 1 },
    { alt: [{ kind: "hops", a: 4, b: 8, max: 24, trap: 4 }, { kind: "hops", a: 3, b: 9, max: 27, trap: 3 }, { kind: "hops", a: 6, b: 2, max: 20, trap: 6 }] }
  ],
}));
