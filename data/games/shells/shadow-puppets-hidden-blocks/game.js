// Shadow Puppets: Hidden Blocks. Skill 1.G.A.2-2. Put solid shapes together to make a new solid shape.
// The known slip: it is just "a tower", with no parts.
Sidekick.game(Sidekick.shell({
  shell: "shadowpuppet",
  title: "Shadow Puppets: Hidden Blocks",
  emoji: "🏰",
  premise: "Luna covered her block towers with clay. Which solid blocks are hiding inside? Build them again!",
  outro: "A tower is made of parts: cubes, boxes, cylinders and cones.",
  hint: "Look at one part at a time. Is it flat, round or pointy?",
  tag: "a_tower_has_no_parts",
  night: "teal",
  rounds: [
    { tower: [["cyl", "cone"]], slip: [["cube", "cone"]], tray: ["cube", "cyl", "cone"], ask: "A cone sits on a cylinder. Build it!", win: "Yes! A cone on a cylinder makes a rocket." },
    { tower: [["cube", "cube"]], slip: [["cyl", "cyl"]], tray: ["cyl", "cube", "cone"], ask: "This box hides 2 blocks. Which ones?", win: "Yes! Two cubes make a box shape." },
    { tower: [["cyl", "cone"], ["cube"], ["cyl", "cone"]], slip: [["cube", "cube"], ["cube"], ["cube", "cube"]], tray: ["cube", "cyl", "cone"], win: "Yes! Cones on cylinders, and a cube between." },
    { tower: [["box", "cube", "cone"]], slip: [["cyl", "cyl", "cyl", "cone"]], ask: "Build the same tower. There is more than one way!", win: "Yes! One box is as tall as two cubes." },
    { alt: [{ tower: [["cube", "cyl", "cone"], ["box"]], slip: [["cube", "cube", "cone"], ["box"]] }, { tower: [["box", "cone"], ["cyl"]], slip: [["box", "cone"], ["cube"]] }, { tower: [["cyl"], ["cube", "cyl", "cone"], ["cyl"]], slip: [["cube"], ["cube", "cube", "cone"], ["cube"]] }] },
  ],
}));
