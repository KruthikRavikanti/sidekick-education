// Food Truck Night: Ballpark Hatch. Skill 7.EE.B.3-2. An estimate made first shows which answers can be right.
// The known slip: not checking if an answer makes sense. `ans` is the estimate itself, so the example hand parks the hatch where its words say.
Sidekick.game(Sidekick.shell({
  shell: "foodtruck",
  title: "Food Truck Night: Ballpark Hatch",
  emoji: "🥡",
  premise: "Slide the hatch to where the answer should land. The right slip flies in. The silly ones go splat.",
  outro: "Estimate first. Then you can spot an answer that makes no sense.",
  hints: ["Tap the numbers to round them. Now they are easy.", "Do it in your head with the round numbers. Put the hatch there."],
  tag: "does_not_estimate",
  rounds: [
    { kind: "hatch", nums: [["$13.20", "$13", "each"], ["5", "5", "combos"]], op: "×", real: 66, ans: 65, odd: [18.2, 132], top: 140, every: 20, wide: 18, trap: 18, ask: "5 combos at $13.20 each. About how much?" },
    { kind: "hatch", board: [27.5, 9.75], nums: [["27½ in", "28", "truck side"], ["9¾ in", "10", "sign"]], op: "−", real: 8.875, ans: 9, top: 20, wide: 1, big: 5, unit: " in", trap: 18, ask: "Hang the sign in the middle. How far is each end from the edge?" },
    { kind: "hatch", nums: [["19.8 lb", "20 lb", "rice"], ["4", "4", "pots"]], op: "÷", real: 4.95, ans: 5, odd: [15.8, 23.8], top: 28, every: 4, wide: 4, big: 5, unit: " lb", trap: 16, ask: "Share 19.8 pounds of rice in 4 pots. About how much in each?" },
    { kind: "hatch", nums: [["3⅞ lb", "4 lb", "shrimp"], ["$8.10", "$8", "a pound"]], op: "×", real: 31.39, ans: 32, odd: [11.98, 62.8], top: 70, every: 10, wide: 10, trap: 12, ask: "3 {7/8} pounds of shrimp at $8.10 a pound. About how much?" },
    { alt: [{ kind: "hatch", nums: [["8.9 h", "9 h", "work"], ["$14.75", "$15", "an hour"]], op: "×", real: 131.28, ans: 135, odd: [23.65, 13.13], top: 175, every: 25, wide: 22, trap: 24, ask: "8.9 hours of work at $14.75 an hour. About how much?" }, { kind: "hatch", nums: [["$59.40", "$60", "the bill"], ["6", "6", "friends"]], op: "÷", real: 9.9, ans: 10, odd: [53.4, 35.6], top: 70, every: 10, wide: 9, trap: 54, ask: "6 friends split a $59.40 bill. About how much each?" }, { kind: "hatch", nums: [["11.2 kg", "11 kg", "beans"], ["$6.95", "$7", "a kilo"]], op: "×", real: 77.84, ans: 77, odd: [18.15, 7.78], top: 105, every: 15, wide: 14, trap: 18, ask: "11.2 kilos of beans at $6.95 a kilo. About how much?" }] }
  ],
}));
