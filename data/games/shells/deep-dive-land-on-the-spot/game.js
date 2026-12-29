// Deep Dive: Land on the Spot. Skill 6.NS.C.6-3. Integers, decimals and fractions on lines that go up and down or left and right.
// The known slip: placing -3.5 between -3 and -2.
Sidekick.game(Sidekick.shell({
  shell: "deepdive",
  title: "Deep Dive: Land on the Spot",
  emoji: "🌊",
  premise: "Doors under the sea open only at the exact spot. Park the pods and the boats right on their numbers.",
  outro: "For a number below 0, the extra part goes further from 0.",
  hint: "Go to the whole number first. Then go the extra part further away from 0.",
  tag: "negative_part_toward_zero",
  rounds: [
    { land: [-3.5], line: "v", trap: [-2.5] },
    { land: [-0.5, 2], line: "h", frac: true, trap: [0.5, 2], why: "Minus one half is half a step to the left of 0." },
    { land: [1.5, -1.25], line: "v", trap: [1.5, -0.75] },
    { land: [-2.75, -4], line: "h", frac: true, trap: [-1.25, -4] },
    { alt: [
      { land: [-4.5], line: "v", trap: [-3.5] },
      { land: [-3.25, 1], line: "h", trap: [-2.75, 1] },
      { land: [-5.75], line: "v", trap: [-4.25] }
    ] }
  ]
}));
