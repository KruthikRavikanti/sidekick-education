// Frosting Factory: Radius Squares. Skill 7.G.B.4-3.
// The area of a circle built up from the radius square: a four-picture lesson (radius, radius square, wedges lined up into an almost-rectangle, a bit more than 3 radius squares), then the child cuts and lines up a cookie by hand and fills in the number in front of π.
// The known slip: using 2 × r (the way round) for the top, or squaring the whole way across instead of the radius
Sidekick.game(Sidekick.shell({
  shell: "frosting",
  title: "Frosting Factory: Radius Squares",
  emoji: "🍪",
  premise: "How much frosting covers a round cookie? Watch the trick, then try it.",
  outro: "The top of a circle is π radius squares: π × r × r.",
  hint: "How big is one radius square? r × r. The top is π of those.",
  tag: "mixes_up_the_formulas",
  rounds: [
    { r: 3, trap: 6 },
    { r: 4, trap: 8 },
    { r: 5, trap: 10 },
    { d: 6, trap: 36 },
    { alt: [{ r: 6, trap: 12 }, { d: 8, trap: 64 }, { r: 7, trap: 14 }, { d: 10, trap: 100 }] }
  ],
}));
