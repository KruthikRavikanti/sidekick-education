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
    { kind: "cook", order: "20 − (8 + 5)", story: "8 and 5 of 20 go home." },
    { kind: "cook", order: "[12 − (2 + 4)] × 3", story: "Each tray loses 2 and 4." },
    { kind: "cook", order: "2 × {20 − [3 × (1 + 4)]}", story: "Each tray loses 3 bags." },
    { alt: [{ kind: "cook", order: "3 × [14 − (4 + 5)]", story: "Each tray loses 4 and 5." }, { kind: "cook", order: "30 − [2 × (3 + 8)]", story: "Two eat 3 and 8 each." }, { kind: "cook", order: "{25 − [2 × (3 + 6)]} × 4", story: "Each tray loses 2 bags." }] }
  ],
}));
