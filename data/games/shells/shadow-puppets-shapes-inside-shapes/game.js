// Shadow Puppets: Shapes in Shapes. Skill 1.G.A.2-1. Put flat shapes together to make a new shape.
// The known slip: not seeing the smaller shapes inside the bigger one.
Sidekick.game(Sidekick.shell({
  shell: "shadowpuppet",
  title: "Shadow Puppets: Shapes in Shapes",
  emoji: "🎭",
  premise: "The tent is dark and the crowd is waiting. Fill each outline with shapes and the shadow wakes up!",
  outro: "Small shapes can make one big new shape.",
  hint: "Find a part you know first. Then fill the part that still glows.",
  tag: "does_not_see_smaller_shapes",
  night: "plum",
  rounds: [
    { puppet: "bus", win: "Two squares make a rectangle!" },
    { puppet: "house", tray: ["half"], win: "A square and a triangle make a house!", ask: "The mouse needs a home. Fill the house!" },
    { puppet: "boat", tray: ["half"], win: "Three triangles and a square make a boat!", ask: "Time to sail! Fill the boat with shapes." },
    { puppet: "cat", tray: ["box", "half"], ask: "Fill the cat! There is more than one way.", win: "Yes! Two rectangles make the same shape as one square." },
    { alt: [{ puppet: "rocket", tray: ["half", "rect"] }, { puppet: "mushroom", tray: ["roof", "rect"] }, { puppet: "fish", tray: ["sq", "tri", "half"] }] },
  ],
}));
