// Butterfly Twins: Tip to Ten. Skill 2.OA.B.2-1. Recall sums of two one-digit numbers: roll one side full to ten, then it is easy.
// The known slip: counting on fingers for every fact, which often ends one short or one over.
Sidekick.game(Sidekick.shell({
  shell: "butterflytwins",
  time: "gold",
  title: "Butterfly Twins: Tip to Ten",
  emoji: "🫐",
  premise: "Tip the wings and the berries roll. Then stretch Boing until every berry has a seat!",
  outro: "Make a ten first. Then the sum is easy to know.",
  hint: "Roll berries to the fuller wing until it holds ten. How many are left?",
  tag: "counts_on_fingers_for_every_fact",
  rounds: [
    { kind: "tip", a: 9, b: 6, trap: 14 },
    { kind: "tip", a: 5, b: 8, trap: 12 },
    { kind: "tip", a: 7, b: 9, trap: 17 },
    { kind: "tip", a: 8, b: 3, trap: 10 },
    { alt: [{ kind: "tip", a: 8, b: 7, trap: 14 }, { kind: "tip", a: 6, b: 8, trap: 13 }, { kind: "tip", a: 9, b: 9, trap: 17 }] }
  ],
}));
