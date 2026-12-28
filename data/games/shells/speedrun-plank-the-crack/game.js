// Speedrun: Plank the Crack. Skill 6.RP.A.3-6. Converting measurement units with ratios.
// The known slip: multiplying when it should divide, so 15 feet becomes 45 yards.
Sidekick.game(Sidekick.shell({
  shell: "speedrun",
  time: "dusk",
  title: "Speedrun: Plank the Crack",
  emoji: "🪵",
  premise: "The salt flat has cracks, and the planks come in other units. Build a bridge that just reaches.",
  outro: "Longer units, fewer of them. Shorter units, more of them.",
  hint: "Is one plank longer or shorter than the unit on the ruler?",
  tag: "multiplies_when_dividing",
  rounds: [
    { plank: [15, "ft"], unit: ["yd", 3], rule: "3 feet = 1 yard", words: ["feet", "yards"], trap: 45, ride: "couch", ask: "The crack is 15 feet wide. Each plank is 1 yard. How many?" },
    { plank: [6, "inch"], unit: ["cm", 0.4], rule: "1 inch = 2.5 cm", words: ["inches", "centimeters"], trap: 2, ride: "snail", ask: "A 6 inch crack, a big deal for a snail. How many 1 cm planks?" },
    { plank: [4, "yard"], unit: ["ft", 0.3333333333333333], rule: "1 yard = 3 feet", words: ["yards", "feet"], trap: 1, ride: "tub", ask: "The crack is 4 yards wide. Each plank is 1 foot. How many?" },
    { plank: [16, "km"], unit: ["mi", 1.6], rule: "1 mile = 1.6 km", words: ["kilometers", "miles"], trap: 26, ride: "toaster", ask: "16 kilometers of road are gone. Rolls of road are 1 mile. How many?" },
    { alt: [
      { plank: [21, "ft"], unit: ["yd", 3], rule: "3 feet = 1 yard", words: ["feet", "yards"], trap: 63, ride: "cart", ask: "The crack is 21 feet wide. Each plank is 1 yard. How many?" },
      { plank: [8, "inch"], unit: ["cm", 0.4], rule: "1 inch = 2.5 cm", words: ["inches", "centimeters"], trap: 3, ride: "snail", ask: "The crack is 8 inches wide. Each plank is 1 cm. How many?" },
      { plank: [24, "in"], unit: ["ft", 12], rule: "12 inches = 1 foot", words: ["inches", "feet"], trap: 36, ride: "cart", ask: "The crack is 24 inches wide. Each plank is 1 foot. How many?" }
    ] }
  ],
}));
