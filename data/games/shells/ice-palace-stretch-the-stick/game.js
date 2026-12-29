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
    { kind: "label", size: [4, 3, 2], unit: "cm", ask: "An ice bed for an ant: 24 cubes, each 1 centimeter long. Label it!" },
    { kind: "label", size: [5, 3, 2], unit: "inch", ask: "A lunch box of ice: 30 cubes, each 1 inch long. Label it!" },
    { kind: "label", size: [2, 2, 2], unit: "foot", ask: "A dog house of ice: 8 cubes, each 1 foot long. Label it!" },
    { kind: "label", size: [3, 2, 2], unit: "inch", count: true, ask: "A cold teapot! Each cube is 1 inch long. What is the volume?" },
    { alt: [{ kind: "label", size: [4, 2, 2], unit: "cm", count: true, ask: "A bathtub for a bug! Its cubes are 1 centimeter long. Volume?" }, { kind: "label", size: [3, 2, 3], unit: "foot", count: true, ask: "A box for a whale snack! Its cubes are 1 foot long. Volume?" }, { kind: "label", size: [3, 3, 2], unit: "inch", count: true, ask: "A drum of ice! Each cube is 1 inch long. What is the volume?" }] }
  ],
}));
