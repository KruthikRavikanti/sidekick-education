// Elephant Spa: Bath Time Stories. Skill 3.MD.A.2-2. One-step stories with kilograms, grams and liters: more, less, groups and fair shares.
// The known slip: adds whatever numbers are there (13 for a dog of 9 and a cat of 4), or mixes the units.
Sidekick.game(Sidekick.shell({
  shell: "elephantspa",
  title: "Elephant Spa: Bath Time Stories",
  emoji: "🛁",
  premise: "Big baths, small guests! Help Peaches balance, pour and share. Then watch the water.",
  outro: "Think about what happens: joining, taking away, groups or sharing.",
  hint: "What happens in the story? See it, then pick your number.",
  tag: "adds_or_mixes_units",
  sky: "sunset",
  toys: ["🐙", "🦆", "⛵", "🌺", "🐠", "🧽"],
  rounds: [
    { left: [["🐩", 9, "dog"]], right: [["🐈", 4, "cat"]], tray: ["1 g", "1 kg"], want: [5, "1 kg"], trap: [13, "1 kg"], ask: "How much heavier is the dog? Add that to the cat!", why: "13 is both pets together. The cat only needs what is missing.", win: "Level! 9 − 4 = 5 kilograms heavier.", hint: "The cat has 4 kilograms. Count up to 9." },
    { jugs: [6, 3], max: 30, trap: 9, ask: "6 jugs hold 3 liters each. How much water in all?", hint: "Count by 3s, one time for each jug." },
    { left: [["🐌", 8], ["🐌", 5]], tray: ["1 g", "1 kg"], want: [13, "1 g"], trap: [13, "1 kg"], ask: "Two snails, 8 grams and 5 grams. Match them both!", why: "Snails are light! Count in grams, not kilograms.", win: "Level! 8 + 5 = 13 grams.", hint: "Put the two snails together: 8 and 5 more." },
    { share: [12, 3], trap: 9, ask: "3 friends share 12 liters. How much in each tub?", hint: "Give each tub 1 liter, then 1 more, until 12 are gone." },
    { alt: [
      { tub: 20, by: -8, max: 30, trap: 28, ask: "The tub has 20 liters. Peaches drinks 8. How much is left?" },
      { jugs: [5, 4], max: 30, trap: 9, ask: "5 jugs hold 4 liters each. How much water in all?" },
      { left: [["🦃", 8, "turkey"]], right: [["🪿", 5, "goose"]], tray: ["1 g", "1 kg"], want: [3, "1 kg"], trap: [13, "1 kg"], ask: "How much heavier is the turkey? Add that to the goose!" },
    ] },
  ],
}));
