// Shape Safari: Binoculars. Skill K.G.B.4-2. Two shapes, seen side by side: what is alike, what is different.
// The known slip: talking only about color or size.
Sidekick.game(Sidekick.shell({
  shell: "shapesafari",
  title: "Shape Safari: Binoculars",
  emoji: "🔎",
  premise: "Two shapes sit in the binoculars. Hang each clue where it is true: on one, or on both!",
  kind: "twins",
  outro: "Look at sides and corners, not at color or size.",
  hint: "Count the corners. Is it true for one shape, or for both?",
  tag: "compares_color_or_size",
  rounds: [
    { pair: ["square", "triangle"], tags: ["c4", "c3", "straight", "color"] },
    { pair: ["square", "rectangle"], tags: ["c4", "straight", "equal", "size"] },
    { pair: ["hexagon", "triangle"], tags: ["c6", "c3", "straight", "equal", "color"] },
    { pair: ["circle", "square"], tags: ["curvy", "c4", "straight", "c3", "color"], hint: "One is round. One has corners. Do they share a clue?" },
    { alt: [
      { pair: ["rectangle", "triangle"], tags: ["c4", "c3", "straight", "equal", "color"] },
      { pair: ["pentagon", "square"], tags: ["c5", "c4", "straight", "equal", "size"] },
      { pair: ["hexagon", "rectangle"], tags: ["c6", "c4", "straight", "equal", "color"] }
    ] }
  ],
}));
