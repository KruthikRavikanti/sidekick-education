// Robot Chef: Boxes First. Skill 5.OA.A.1-1. Work out expressions with ( ), [ ] and { }.
// The known slip: the boxes are ignored, so (4 + 6) × 3 comes out as 22.
Sidekick.game(Sidekick.shell({
  shell: "robotchef",
  title: "Robot Chef: Boxes First",
  emoji: "🍽️",
  premise: "Bolt cooks what the card says. Push the foods together, but cook the inside box first!",
  outro: "Start with the inside box. Then work your way out.",
  hint: "Find the box that is deepest inside. Push those two foods together first.",
  tag: "ignores_grouping",
  rounds: [
    { kind: "cook", order: "(4 + 6) × 3", story: "3 guests each want 4 and 6." },
    { kind: "cook", order: "20 − (8 + 5)", story: "20 treats. 8 and 5 go home." },
    { kind: "cook", order: "[12 − (2 + 4)] × 3", story: "3 trays of 12 lose 2 and 4 each." },
    { kind: "cook", order: "2 × {20 − [3 × (1 + 4)]}", story: "2 trays of 20 lose 3 bags each." },
    { alt: [{ kind: "cook", order: "3 × [14 − (4 + 5)]", story: "3 trays of 14 lose 4 and 5 each." }, { kind: "cook", order: "30 − [2 × (3 + 8)]", story: "2 guests each eat 3 and 8 of 30." }, { kind: "cook", order: "{25 − [2 × (3 + 6)]} × 4", story: "4 trays of 25 lose 2 bags each." }] }
  ],
}));
