// Ice Palace: Stretch the Stick. Skill 5.MD.C.4-2. Volume in cubic centimeters, cubic inches and cubic feet.
// The known slip: writing square units, 24 square centimeters.
Sidekick.game(Sidekick.shell({
  shell: "icepalace",
  title: "Ice Palace: Stretch the Stick",
  emoji: "📏",
  premise: "Pull a stick into a square. Pull the square into a cube. That is the unit for every ice box!",
  outro: "A cube that is 1 inch on every side is 1 cubic inch.",
  hints: ["How long is the side of one cube? Pick that stick.", "A box is filled with cubes, so the unit is cubic."],
  tag: "square_units_for_volume",
  sky: 2,
  rounds: [
    { kind: "label", size: [4, 3, 2], unit: "cm" },
    { kind: "label", size: [5, 3, 2], unit: "inch" },
    { kind: "label", size: [2, 2, 2], unit: "foot" },
    { kind: "label", size: [3, 2, 2], unit: "inch", count: true },
    { alt: [{ kind: "label", size: [4, 2, 2], unit: "cm", count: true }, { kind: "label", size: [3, 2, 3], unit: "foot", count: true }, { kind: "label", size: [3, 3, 2], unit: "inch", count: true }] }
  ],
}));
