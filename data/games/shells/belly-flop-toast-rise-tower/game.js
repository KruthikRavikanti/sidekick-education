// Belly Flop Toast: Rise, Tower! Skill 1.G.A.2-2. Name the solid shapes in a tower and build it from them.
// The slip: a cone is called a triangle and a cylinder a rectangle. From the front they look alike. When the tower turns, they do not.
Sidekick.game(Sidekick.shell({
  shell: "toastdivers",
  title: "Belly Flop Toast: Rise, Tower!",
  emoji: "🥐",
  premise: "The divers need a new tower. Cut flat dough, pull it up into solids, and let the table turn!",
  outro: "Solid shapes make a new solid shape. A cone is not a triangle: its foot is a circle.",
  hint: "Think of its foot. What does it stand on?",
  tag: "flat_names_for_solids",
  wall: "peach",
  rounds: [
    { tower: ["cyl", "cone"] },
    { tower: ["cube", "cyl"] },
    { tower: ["box", "cone"] },
    { tower: ["cube", "cube", "cone"], win: "Two cubes make one tall box, with a cone on top." },
    { alt: [
      { tower: ["box", "cyl", "cone"] },
      { tower: ["cyl", "cube", "cone"] },
      { tower: ["cube", "cyl", "cyl"] }] }
  ],
  spares: [
    { tower: ["cyl", "cube"] },
    { tower: ["cube", "cone"] },
    { tower: ["cyl", "cyl", "cone"], win: "Two cylinders make one tall cylinder, with a cone on top." }
  ],
}));
