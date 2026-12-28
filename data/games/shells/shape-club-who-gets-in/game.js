// Shape Club: Who Gets In? Skill 5.G.B.3-1. A square keeps every rule of the rectangle room, so it belongs there too.
// The known slip: leaving the square outside because it is not "a rectangle".
Sidekick.game(Sidekick.shell({
  shell: "shapeclub",
  title: "Shape Club: Who Gets In?",
  emoji: "🪩",
  premise: "Bo the bouncer checks the rule, not the look. Let in every guest who keeps the rule!",
  outro: "A square is a rectangle and a rhombus. It keeps both of their rules.",
  hints: ["Read the rule on the sign. Check each guest.", "Little corner marks are right angles. Little lines are equal sides."],
  tag: "square_is_not_a_rectangle",
  sky: 0,
  rounds: [
    { kind: "door", room: "rect", guests: ["rect", "rhomb", "square", "trap", "rect@70"] },
    { kind: "door", room: "rhomb", guests: ["rhomb", "square@45", "rect", "para", "rhomb@80", "kite"] },
    { kind: "door", room: "para", guests: ["para", "trap", "square@20", "rhomb", "quad", "rect@25"] },
    { kind: "door", room: "quad", guests: ["quad", "square", "tri", "trap", "kite", "para@60"] },
    { alt: [{ kind: "door", room: "rect", guests: ["para", "square@45", "rect@30", "rhomb@40", "square", "rect@90"] }, { kind: "door", room: "rhomb", guests: ["square@20", "para", "rhomb@30", "rect", "square", "rhomb@75"] }, { kind: "door", room: "para", guests: ["kite", "rect", "square@45", "trap@20", "rhomb", "para@40"] }] }
  ],
}));
