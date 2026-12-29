// Shape Safari: Photo Album. Skill K.G.A.1-1. Shapes are hiding in real things: a wheel, a door, a tent.
// The known slip: only the neat drawing on paper counts as a shape, so a real thing gets the wrong name.
Sidekick.game(Sidekick.shell({
  shell: "shapesafari",
  title: "Shape Safari: Photo Album",
  emoji: "📷",
  premise: "Ride through the valley with a camera. Snap real things that have the right shape!",
  kind: "photo",
  outro: "Shapes hide in real things. Look around you!",
  hint: "Slide the picture. Trace the edge of a thing with your eyes.",
  tag: "only_textbook_shapes",
  rounds: [
    { slots: ["circle", "circle", "circle"], trap: "egg" },
    { slots: ["rectangle", "rectangle", "rectangle"], trap: "tent" },
    { slots: ["triangle", "triangle", "triangle"], trap: "flag" },
    { slots: ["square", "square", "hexagon"], trap: "cookie" },
    { alt: [
      { slots: ["circle", "rectangle", "triangle"], trap: "crate" },
      { slots: ["square", "triangle", "hexagon"], trap: "gong" },
      { slots: ["triangle", "circle", "square"], trap: "door" }
    ] }
  ],
}));
