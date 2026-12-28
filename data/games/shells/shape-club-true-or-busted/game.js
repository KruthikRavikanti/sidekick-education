// Shape Club: True or Busted. Skill 5.G.B.3-2. Show why with an example or with a rule.
// The known slip: "because it looks like one".
Sidekick.game(Sidekick.shell({
  shell: "shapeclub",
  title: "Shape Club: True or Busted",
  emoji: "🔎",
  premise: "Rumors fly around the club. Prove the true ones with a tool. Bust the others with a shape!",
  outro: "One shape can bust a rumor. A rule can prove it. Looks cannot do either.",
  hints: ["What is the rule of that room? Test only that.", "Watch the lamps while you stretch the shape."],
  tag: "looks_only",
  sky: 1,
  rounds: [
    { kind: "prove", guest: "square", room: "rect", tilt: 20 },
    { kind: "bust", guest: "rect", room: "square", from: [4, 0, 4] },
    { kind: "prove", guest: "rhomb", room: "para", tilt: 12 },
    { kind: "bust", guest: "rhomb", room: "square", from: [4, 0, 4] },
    { alt: [{ kind: "prove", guest: "square", room: "rhomb", tilt: 45 }, { kind: "bust", guest: "rhomb", room: "square", from: [3, 0, 3] }, { kind: "bust", guest: "rect", room: "square", from: [3, 2, 3] }] }
  ],
}));
