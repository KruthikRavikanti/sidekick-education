// Gelato Lab: Cones. Skill 8.G.C.9-2. A cone holds one third of the cup with the same width and height.
// The known slip: leaving out the one third, so the whole cup goes into the cone.
Sidekick.game(Sidekick.shell({
  shell: "gelato",
  title: "Gelato Lab: Cones",
  emoji: "🍦",
  premise: "At the Gelato Lab every pour is measured in π. Fill the cones, not the floor.",
  outro: "Three cones fill one cup of the same width and height. That is the one third.",
  hint: "Work out the full cup first: π × radius × radius × height. Then take a third.",
  tag: "cone_forgets_one_third",
  rounds: [
    { fill: "cone", r: 3, h: 4, trap: 36, hint: "The full cup is 36π. Three cones fill it. How much is one?" },
    { count: "cone", r: 3, h: 4, cup: 8, trap: 2, hint: "Three cones fill a cup that is 4 tall. This cup is 8 tall." },
    { fill: "cone", r: 6, h: 4, step: 4, trap: 144 },
    { stretch: 18, r: 3, trap: 2, hint: "A cone needs to be three times as tall as a cup that holds the same." },
    { alt: [
      { fill: "cone", r: 3, h: 10, trap: 90 },
      { fill: "cone", r: 5, h: 6, step: 5, trap: 150 },
      { fill: "cone", r: 4, h: 9, step: 4, trap: 144 }
    ] }
  ],
}));
