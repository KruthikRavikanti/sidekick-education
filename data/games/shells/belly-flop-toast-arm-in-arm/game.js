// Belly Flop Toast: Arm in Arm. Skill 1.G.A.2-1. Two or more flat shapes together make a new shape.
// The slip: two of a shape make the same shape, only bigger. Two squares are a long rectangle, not a big square.
Sidekick.game(Sidekick.shell({
  shell: "toastdivers",
  title: "Belly Flop Toast: Arm in Arm",
  emoji: "🍞",
  premise: "Toast always lands on its butter side. Make the butter just the shape the divers make together!",
  outro: "Shapes that join make a new shape. Two squares make a rectangle, two triangles can make a square.",
  hint: "Think of the slices side by side. How long is that? How tall?",
  tag: "two_make_a_bigger_same",
  rounds: [
    { pull: [2, "sq"] },
    { team: "square", hint: "Which two slices fit into the square with no butter left?" },
    { pull: [2, "rect"], hint: "They could also lie on top of each other." },
    { team: "circle", hint: "Look for slices with one flat side and one round side." },
    { alt: [
      { pull: [3, "sq"] },
      { team: "rect" },
      { team: "square", tray: ["half", "sq", "round", "rect"] }] }
  ],
  spares: [
    { pull: [3, "rect"], hint: "They could also lie on top of each other." },
    { team: "rect", tray: ["sq", "rect", "round", "half"], hint: "Send slices until no butter is left." },
    { team: "circle", tray: ["half", "round", "rect", "tri"], hint: "Look for slices with one flat side and one round side." }
  ],
}));
