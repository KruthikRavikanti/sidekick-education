// Shape Muncher: Name the Solids. Skill K.G.A.3-2.
// Naming the common solids: the muncher eats only cubes, or balls, cones or cylinders, and the flat look-alike (a square for a cube, a circle for a ball) sits on the next plate.
// The known slip: using the flat name for the solid, so squares get fed to the cube muncher
Sidekick.game(Sidekick.shell({
  shell: "munch",
  title: "Shape Muncher: Name the Solids",
  emoji: "🦖",
  premise: "Today the muncher eats solid shapes only. A cube is not a square!",
  outro: "Cube, ball, cone, cylinder: solid shapes have their own names.",
  hint: "Can you hold it, or is it flat like paper? Flat ones stay on the plate.",
  tag: "uses_2d_names_for_3d",
  rounds: [
    { eat: "cube", menu: ["cube", "sq", "ball", "cube small", "cyl", "sq small"], trap: [1, 2, 4, 6] },
    { eat: "ball", menu: ["circ", "ball", "cone", "ball small", "circ small", "cube"], trap: [1, 2, 4, 5] },
    { name: true, eat: "cyl", menu: ["cyl", "rect", "cone", "cyl small", "circ", "cube", "cyl turn"], trap: [1, 2, 4, 7] },
    { name: true, eat: "cone", menu: ["tri", "cone", "cyl", "cone small", "ball", "tri turn", "cone turn"], trap: [1, 2, 4, 6, 7] },
    { alt: [{ name: true, eat: "cube", menu: ["sq", "cube", "rect", "cube turn", "ball", "cube small", "cyl"], trap: [1, 2, 4, 6] }, { name: true, eat: "ball", menu: ["ball", "circ", "cyl", "ball small", "cone", "circ small", "cube"], trap: [1, 2, 4, 6] }, { name: true, eat: "cyl", menu: ["rect", "cyl", "cube", "cyl small", "cone", "circ", "cyl turn"], trap: [1, 2, 4, 7] }, { name: true, eat: "cone", menu: ["cone", "tri", "ball", "cone turn", "cube", "tri small", "cone small"], trap: [1, 2, 4, 6, 7] }] }
  ],
}));
