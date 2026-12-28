// Elephant Spa: Gram, Kilogram, Liter. Skill 3.MD.A.2-1. Feel how big a gram, a kilogram and a liter are, then read a scale.
// The known slip: no sense of how heavy a kilogram is (1 kilogram for a paper clip).
Sidekick.game(Sidekick.shell({
  shell: "elephantspa",
  title: "Elephant Spa: Gram, Kilogram, Liter",
  emoji: "🐘",
  premise: "Peaches the elephant weighs her guests and fills their baths. Guess first, then let go!",
  outro: "A paper clip is about 1 gram. A pineapple is about 1 kilogram.",
  hint: "A gram is like a paper clip. A kilogram is like a pineapple.",
  tag: "no_unit_sense",
  rounds: [
    { weigh: "📎", name: "paper clip", tray: ["1 g", "1 kg"], want: [1, "1 g"], trap: [1, "1 kg"], ask: "How heavy is a paper clip? 1 gram or 1 kilogram?", win: "Level! A paper clip is about 1 gram." },
    { weigh: "🍉", name: "melon", tray: ["1 g", "1 kg"], want: [5, "1 kg"], trap: [5, "1 g"], ask: "How heavy is a big melon? 5 grams or 5 kilograms?", win: "Level! A big melon is about 5 kilograms." },
    { fill: "bottle", tray: ["1 L", "100 L"], want: [1, "1 L"], trap: [1, "100 L"], ask: "How much fits in a water bottle? 1 liter or 100 liters?", win: "Full! A big water bottle holds about 1 liter.", hint: "A liter is one big water bottle." },
    { mark: 14, step: 2, max: 20, trap: 18, ask: "Peaches wants 14 liters. Fill her tub!", win: "Yes! Each line is 2 liters, so this is 14.", hint: "Look at 0 and 10. There are 5 steps, so each line is 2." },
    { alt: [
      { weigh: "🐈", name: "cat", tray: ["1 g", "1 kg"], want: [4, "1 kg"], trap: [4, "1 g"], ask: "How heavy is a cat? 4 grams or 4 kilograms?" },
      { weigh: "🪙", name: "coin", tray: ["1 g", "1 kg"], want: [5, "1 g"], trap: [5, "1 kg"], ask: "How heavy is a coin? 5 grams or 5 kilograms?" },
      { fill: "pool", tray: ["1 L", "100 L"], want: [3, "100 L"], trap: [3, "1 L"], ask: "How much fills this pool? 3 liters or 300 liters?" },
    ] },
  ],
}));
