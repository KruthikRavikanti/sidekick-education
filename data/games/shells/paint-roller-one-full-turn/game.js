// Paint Roller Road: One Full Turn. Skill 7.G.B.4-1.
// Circumference as the stripe a rolling wheel paints: three pictures (the way across, one full turn, the stripe is 3 wheels and a bit), then the child plants a flag where the wheel will stop, on a road marked in steps of π.
// The known slip: using the radius where the way across is needed (or doubling the diameter)
Sidekick.game(Sidekick.shell({
  shell: "wheel",
  title: "Paint Roller Road: One Full Turn",
  emoji: "🛞",
  premise: "A wheel with wet paint rolls down the road. How long a stripe does one turn paint?",
  outro: "One turn paints π × the way across the wheel.",
  hint: "How far is it straight across the wheel? One turn paints π of those.",
  tag: "uses_radius_for_diameter",
  rounds: [
    { d: 4, trap: 8 },
    { r: 3, trap: 3 },
    { stripe: 14, find: "r", trap: 14 },
    // the way across again, so nobody doubles without looking
    { d: 7, trap: 14 },
    { alt: [{ r: 4, trap: 4 }, { r: 5, trap: 5 }, { stripe: 18, find: "r", trap: 18 }, { r: 6, trap: 6 }] }
  ],
}));
