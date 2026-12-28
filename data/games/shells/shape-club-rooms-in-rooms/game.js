// Shape Club: Rooms in Rooms. Skill 5.G.B.4-2. Draw the map of the categories, from most general to most special.
// The known slip: putting the square on the outside, as if it were the biggest group.
Sidekick.game(Sidekick.shell({
  shell: "shapeclub",
  title: "Shape Club: Rooms in Rooms",
  emoji: "🗺️",
  premise: "The club has rooms inside rooms. Hang the signs so every shape can find its way in!",
  outro: "The biggest group goes outside. A square is the most special one, deep inside.",
  hints: ["Which group is so big that everyone here fits in?", "Every square is a rectangle. So squares go inside rectangles."],
  tag: "reversed_hierarchy",
  sky: 3,
  rounds: [
    { kind: "map", rooms: ["quad", "rect", "square"] },
    { kind: "map", rooms: ["quad", "para", "rect", "square"] },
    { kind: "map", rooms: ["quad", "para", "rhomb", "square"] },
    { kind: "map", tree: true, rooms: ["quad", "para", "rect", "rhomb", "square"] },
    { alt: [{ kind: "map", tree: true, rooms: ["quad", "trap", "para", "rect", "rhomb", "square"] }, { kind: "map", rooms: ["quad", "para", "rect", "square"] }, { kind: "map", rooms: ["quad", "para", "rhomb", "square"] }] }
  ],
}));
