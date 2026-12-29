// Shape Muncher: Flat or Solid. Skill K.G.A.3-1.
// Flat shapes (square, circle, triangle) against solid shapes (cube, ball, cone, cylinder).
// Calling a cube a square, or a ball a circle, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "munch",
  title: "Shape Muncher: Flat or Solid",
  emoji: "🐻",
  premise: "Some shapes are flat. Some are solid! Feed the muncher the right kind.",
  outro: "Flat shapes lie down like paper. Solid shapes you can hold.",
  hint: "Could you hold it in your hand like a ball or a box? Then it is solid.",
  tag: "flat_name_for_a_solid",
  rounds: [
    { eat: "solid", menu: ["cube", "sq", "ball", "circ", "cone", "tri"], trap: [1, 2, 3, 5] },
    { eat: "flat", menu: ["sq", "cube", "circ", "ball", "tri", "cyl"], trap: [1, 2, 3, 5] },
    { eat: "solid", menu: ["cyl", "circ", "cube small", "rect", "ball", "cone turn", "sq"], trap: [1, 2, 3, 5, 6] },
    { name: true, eat: "flat", menu: ["cone", "tri", "ball small", "circ", "cube", "rect", "hex", "cyl"], trap: [1, 2, 4, 6, 7] },
    { alt: [{ name: true, eat: "cube", menu: ["cube", "sq", "cube small", "rect", "cyl", "sq turn", "ball"], trap: [1, 2, 3] }, { name: true, eat: "solid", menu: ["tri", "cone", "circ", "ball", "sq small", "cube turn", "cyl"], trap: [2, 3, 4, 6, 7] }, { name: true, eat: "flat", menu: ["ball", "circ small", "cube", "sq turn", "cyl", "tri", "cone"], trap: [1, 2, 4, 6] }] },
  ],
}));
