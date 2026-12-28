// Laser Slice: Round Glass. Skill 7.G.A.3-2. Slices of cylinders, cones and balls, also on a slant.
// The known slip: a round solid always gives a circle, and slanted cuts are hard to picture.
Sidekick.game(Sidekick.shell({
  shell: "laserslice",
  title: "Laser Slice: Round Glass",
  emoji: "🔵",
  premise: "Tonight it is the round room: tubes, cones and one very smug glass ball. Slice them all.",
  outro: "Water in a tilted glass is a slice too. Check your next drink.",
  hint: "Picture the edge of the cut. Does it touch a flat end?",
  tag: "round_solid_always_circle",
  curves: true,
  rounds: [
    { solid: "cylinder", pour: "rectangle", from: [30, 0], to: [90, 0], trap: [0, 0], why: "Standing up, the water’s top is a circle. Lay the glass on its side.", hint: "Turn the glass until it lies down flat." },
    { solid: "ball", neon: [45, 0], trap: [6, 4, 1], why: "A ball looks the same from every side. Even a slanted cut is a circle.", hint: "Use a curved tube. As tall as it is wide." },
    { solid: "cone", cut: "triangle", from: [30, 1], to: [90, 0], trap: [0, 0], why: "A level cut makes a circle. For a point, cut down through the tip.", hint: "Stand the sheet up straight. Then slide it to the tip." },
    { solid: "cone", cut: "oval", from: [0, 0], to: [30, 0], trap: [90, 1], why: "That sheet hits the flat base. Tilt it so it only crosses the round side.", hint: "Start level. Then lean the sheet a little." },
    { alt: [
      { solid: "cylinder", neon: [90, 0], trap: [5, 5, 1] },
      { solid: "cylinder", cut: "rectangle", from: [30, 1], to: [90, 0], trap: [0, 0] },
      { solid: "cylinder", pour: "oval", from: [90, 0], to: [30, 0], trap: [0, 0] }
    ] }
  ],
}));
