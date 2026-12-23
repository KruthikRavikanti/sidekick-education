// Paint Roller Road: One Full Turn. Skill 7.G.B.4-1.
// Circumference as the stripe a rolling wheel paints: a four-picture lesson (diameter, one full turn, the stripe, the stripe measured as 3 wheels and a bit), then the child rolls a wheel a quarter turn per tap and fills in the number in front of π.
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
    { r: 5, trap: 5 },
    { alt: [{ r: 4, trap: 4 }, { r: 6, trap: 6 }, { stripe: 18, find: "r", trap: 18 }, { r: 8, trap: 8 }] }
  ],
}));
