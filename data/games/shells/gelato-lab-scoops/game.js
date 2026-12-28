// Gelato Lab: Perfect Scoops. Skill 8.G.C.9-3. A ball holds 4/3 of π × radius × radius × radius.
// The known slip: squaring the radius instead of cubing it.
Sidekick.game(Sidekick.shell({
  shell: "gelato",
  title: "Gelato Lab: Perfect Scoops",
  emoji: "🍨",
  premise: "The lab wants perfectly round scoops. Shape a block of gelato, melt it, and fill the ball.",
  outro: "A ball is a cube of the radius and a third more, times π.",
  hint: "Fill the cube of the radius first. Then add one third more.",
  tag: "sphere_squares_radius",
  rounds: [
    { fill: "ball", r: 3, trap: 12, hint: "3 × 3 × 3 is 27. One third of that is 9 more." },
    { count: "ball", r: 3, trap: 4, hint: "It is twice as wide, twice as deep and twice as tall." },
    { fill: "ball", r: 6, trap: 48, hint: "6 × 6 × 6 is 216. Then add a third of that." },
    { fill: "half", r: 6, trap: 24, why: "6 × 6 is only one flat layer. Use 6 × 6 × 6, then half of 4/3 of it.", hint: "Work out the whole ball: 288π. Then halve it." },
    { alt: [
      { fill: "ball", r: 9, trap: 108 },
      { fill: "ball", r: 3, across: true, trap: 12 },
      { fill: "half", r: 3, trap: 6 }
    ] }
  ],
}));
