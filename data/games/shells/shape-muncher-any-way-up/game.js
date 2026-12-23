// Shape Muncher: Any Way Up. Skill K.G.A.2-2.
// A shape keeps its name however it is turned: a square on its corner is still a square.
// Picking only the upright one is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "munch",
  title: "Shape Muncher: Any Way Up",
  emoji: "🐸",
  premise: "Some shapes are turned around! Feed the muncher every one that matches.",
  outro: "A turned square is still a square.",
  hint: "Turn your head! Count the sides. It is the same shape any way up.",
  tag: "only_the_upright_one",
  rounds: [
    { eat: "tri", menu: ["tri", "sq", "tri turn", "circ", "rect", "tri turn"], trap: [1] },
    { eat: "sq", menu: ["sq", "tri", "sq turn", "rect", "circ", "sq turn"], trap: [1] },
    { eat: "rect", menu: ["rect", "tri turn", "rect turn", "circ", "hex", "rect turn", "tri"], trap: [1] },
    { name: true, eat: "sq", menu: ["sq turn", "rect turn", "sq small turn", "tri", "sq", "hex turn", "circ"], trap: [5] },
    { alt: [{ name: true, eat: "tri", menu: ["tri turn", "sq turn", "tri", "hex", "tri small turn", "rect", "circ"], trap: [3] }, { name: true, eat: "sq", menu: ["sq turn", "tri turn", "sq small turn", "rect", "sq", "circ", "hex turn"], trap: [5] }, { name: true, eat: "rect", menu: ["rect turn", "tri", "rect", "hex turn", "rect small turn", "circ", "tri turn"], trap: [3] }] },
  ],
}));
