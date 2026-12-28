// Shape Club: All the Bands. Skill 5.G.B.4-1. Name every category a shape belongs to.
// The known slip: picking only one category, its own name.
Sidekick.game(Sidekick.shell({
  shell: "shapeclub",
  title: "Shape Club: All the Bands",
  emoji: "🎟️",
  premise: "Every club has its own wristband. Give each guest all the bands that fit, not just one!",
  outro: "One shape can belong to many groups. Check every rule.",
  hints: ["Check the rules one by one. Which are true for this guest?", "Every guest with 4 sides gets the quadrilateral band."],
  tag: "only_one_category",
  sky: 2,
  rounds: [
    { kind: "bands", guest: "rect" },
    { kind: "bands", guest: "square", tilt: 20 },
    { kind: "bands", guest: "trap" },
    { kind: "bands", guest: "rhomb", tilt: 30 },
    { alt: [{ kind: "bands", guest: "square", tilt: 45 }, { kind: "bands", guest: "rect", tilt: 65 }, { kind: "bands", guest: "para", tilt: 20 }] }
  ],
}));
