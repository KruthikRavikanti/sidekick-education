// Space Donuts: One Long Order. Skill 3.OA.A.3-3. Inches and liters: which number is a length, and which one counts things?
// The known slip: picking the math from one word, or just adding (6 inches and 9 ribbons: 15).
Sidekick.game(Sidekick.shell({
  shell: "spacedonuts",
  title: "Space Donuts: One Long Order",
  emoji: "🍩",
  premise: "Zorp orders very long donuts. Lay more, pull, or slice. Then see if it fits the box!",
  outro: "Ask first: what does each number count? Inches, or donuts?",
  hint: "What does the second number count: donuts, or inches?",
  tag: "wrong_math_for_the_story",
  rounds: [
    { long: 5, rolls: 4, ask: "One donut is 5 inches long. How long are 4 donuts end to end?" },
    { long: 5, grow: 4, ask: "A 5-inch donut grows 4 inches in the oven. How long is it now?" },
    { long: 40, each: 8, unit: "liters", ask: "40 liters of glaze go into 8-liter buckets. How many buckets?" },
    { long: 40, bite: 8, ask: "A 40-inch donut! Zorp bites off 8 inches. How long is it now?" },
    { alt: [
      { long: 6, rolls: 9, ask: "Zorp wants 9 donuts end to end, 6 inches each. How long is that?" },
      { long: 8, rolls: 7, ask: "Each donut is 8 inches long. How long is a row of 7?" },
      { long: 36, each: 4, ask: "A 36-inch donut. Every alien gets 4 inches. How many can eat?" }
    ] }
  ],
  spares: [
    { long: 6, rolls: 4, ask: "One donut is 6 inches long. How long are 4 donuts end to end?" },
    { long: 9, rolls: 3, ask: "Zorp lays 3 donuts in a row. Each is 9 inches. How long is the row?" },
    { long: 7, grow: 5, ask: "A 7-inch donut grows 5 inches in the oven. How long is it now?" },
    { long: 8, grow: 3, ask: "Blip pulls an 8-inch donut 3 inches longer. How long is it now?" },
    { long: 30, each: 5, unit: "liters", ask: "30 liters of glaze go into 5-liter buckets. How many buckets?" },
    { long: 28, each: 7, unit: "liters", ask: "28 liters of glaze go into 7-liter buckets. How many buckets?" },
    { long: 30, bite: 5, ask: "A 30-inch donut! Zorp bites off 5 inches. How long is it now?" },
    { long: 28, bite: 4, ask: "4 inches of a 28-inch donut are eaten. How long is the rest?" }
  ],
}));
