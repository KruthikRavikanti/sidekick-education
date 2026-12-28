// Growth Check: Bar or Rope?. Skill 8.F.A.3-1. y = mx + b makes a line, and rules such as y = x² do not.
// The known slip: thinking y = x² is linear.
Sidekick.game(Sidekick.shell({
  shell: "growthcheck",
  title: "Growth Check: Bar or Rope?",
  emoji: "🎬",
  premise: "Film a rule frame by frame. Then drop a steel bar on the tops and see if it lies flat.",
  outro: "Equal steps make a line. When the steps keep changing, it bends.",
  hint: "Look at the steps between the frames. Are they all the same?",
  tag: "thinks_square_is_linear",
  rounds: [
    { kind: "test", rule: [2, 3], look: "plant" },
    { kind: "test", rule: "x2", look: "rumor" },
    { kind: "test", rule: [-3, 12], look: "candle" },
    { kind: "test", rule: "down2", look: "battery" },
    { alt: [{ kind: "test", rule: "x2", name: "A = s²", look: "tiles" }, { kind: "test", rule: [3, 1], look: "tank" }, { kind: "test", rule: "double", look: "rumor" }] }
  ],
}));
