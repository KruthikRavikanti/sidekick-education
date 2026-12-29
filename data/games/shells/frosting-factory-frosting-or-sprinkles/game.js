// Frosting Factory: Frosting or Sprinkles. Skill 7.G.B.4-2.
// Circumference and area side by side: the lesson unrolls the edge of a cookie (3 across and a bit), then the rounds switch between sprinkles round the edge (π × 2r) and frosting on top (π × r × r).
// The known slip: mixing up the two formulas: r × r for the edge, or 2 × r for the top
Sidekick.game(Sidekick.shell({
  shell: "frosting",
  lesson: "edge",
  title: "Frosting Factory: Frosting or Sprinkles",
  emoji: "🍪",
  premise: "Frosting covers the top. Sprinkles go round the edge. Which number goes with which?",
  outro: "Round the edge is π × the way across. The top is π × r × r.",
  hint: "Is it the top or the edge? The edge uses the way across. The top uses a radius square.",
  tag: "mixes_up_the_formulas",
  rounds: [
    { r: 3, edge: true, trap: 9 },
    { r: 5, trap: 10 },
    { r: 4, edge: true, trap: 16 },
    { d: 6, edge: true, trap: 12 },
    { alt: [{ r: 6, edge: true, trap: 36 }, { r: 6, trap: 12 }, { d: 10, trap: 10 }, { d: 8, edge: true, trap: 16 }, { r: 7, edge: true, trap: 49 }] }
  ],
}));
