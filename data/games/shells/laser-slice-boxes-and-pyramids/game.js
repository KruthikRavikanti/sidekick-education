// Laser Slice: Boxes and Pyramids. Skill 7.G.A.3-1. The shape of a slice depends on where the sheet goes in.
// The known slip: every slice of a pyramid is a triangle.
Sidekick.game(Sidekick.shell({
  shell: "laserslice",
  title: "Laser Slice: Boxes and Pyramids",
  emoji: "🔴",
  premise: "The glass museum is closed. You have a laser and until sunrise. Cut five perfect slices.",
  outro: "Every wall the sheet hits becomes one side of the slice.",
  hint: "Count the walls the sheet cuts. Each wall makes one side.",
  tag: "pyramid_slice_always_triangle",
  rounds: [
    { solid: "pyramid", cut: "square", from: [45, 0], to: [0, 0], trap: [90, 0], why: "Only a cut through the tip makes a triangle. A level cut hits all four walls.", hint: "Level the sheet with the base. It hits four walls." },
    { solid: "box", neon: [0, 0], trap: [4, 4], why: "The sheet runs the whole length of the box. Make it longer than it is wide." },
    { solid: "pyramid", neon: [90, 1], trap: [0, 5], why: "This cut misses the tip, so the top stays flat.", hint: "Look where the sheet leaves the pyramid at the top. Is that the tip?" },
    { solid: "cube", cut: "rectangle", from: [0, 0], to: [45, 0], trap: [90, 0], why: "Level and straight down both give a square. A slanted cut is longer.", hint: "Lean the sheet. A slanted path is longer than a straight one." },
    { alt: [
      { solid: "pyramid", neon: [0, -1], trap: [0, 4] },
      { solid: "pyramid", cut: "triangle", from: [30, 1], to: [90, 0], trap: [90, 1] },
      { solid: "wedge", cut: "rectangle", from: [45, 1], to: [0, 0], trap: [90, 0] }
    ] }
  ],
}));
