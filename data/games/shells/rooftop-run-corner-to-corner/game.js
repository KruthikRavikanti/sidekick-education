// Rooftop Run: Corner to Corner. Skill 8.G.B.7-2. Use the theorem in 3D: the floor first, then up.
// The known slip: adding the three edges, or not finding the right triangle inside the solid.
Sidekick.game(Sidekick.shell({
  shell: "rooftop",
  title: "Rooftop Run: Corner to Corner",
  emoji: "🏙️",
  premise: "Stretch a rope through a glass tower, from the bottom corner to the far top corner. Then swing some ladders.",
  outro: "Look for the right triangle. In a box there are two: one lies on the floor, one stands on it.",
  hint: "First the triangle on the floor. Its long side is the bottom of the triangle that stands up.",
  tag: "adds_the_edges",
  gear: ["🎒", "🎧", "📻", "🪁", "🧢", "🛹"],
  rounds: [
    { box: [3, 4, 12], ask: "A 3 by 4 by 12 tower. Rope of lights, corner to far corner.", trap: [7, 19] },
    { ladder: 10, up: 8, ask: "A kite is 8 feet up. The ladder is 10 long. Where is its foot?", trap: 2, hint: "The ladder is the long side. 10 × 10 is 100. Take away 8 × 8." },
    { box: [9, 12, 8], ask: "A 9 by 12 by 8 hall. Rope of lights, corner to far corner.", trap: [21, 29] },
    { ladder: 13, up: 12, ask: "A kite 12 feet up, a ladder 13 long. Where does its foot go?", trap: 1, hint: "13 × 13 is 169. 12 × 12 is 144. What is left?" },
    { alt: [
      { box: [8, 6, 24], ask: "Last one: 8 by 6 by 24. Rope of lights, corner to far corner.", trap: [14, 38] },
      { box: [12, 9, 20], ask: "Last one: 12 by 9 by 20. Rope of lights, corner to far corner.", trap: [21, 41] },
      { box: [4, 3, 12], ask: "Last one: 4 by 3 by 12. Rope of lights, corner to far corner.", trap: [7, 19] }
    ] }
  ],
}));
