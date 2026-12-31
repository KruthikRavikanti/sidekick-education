// Cloud on Probation: Rain for One. Skill 6.RP.A.2-1. The unit rate a/b: 12 liters for 4 cacti is 3 liters per cactus.
// The slip: the two numbers are subtracted, 12 − 4 = 8 for one cactus.
Sidekick.game(Sidekick.shell({
  shell: "cloudcourt",
  title: "Cloud on Probation: Rain for One",
  emoji: "🌧️",
  premise: "Nim the cloud owes the city some fair rain. Set the amount for one, and he gives everybody the same.",
  outro: "A unit rate is what one gets when all get the same. 12 ÷ 4 = 3 liters per cactus.",
  hint: "Share the rain out equally. How much is that for just one?",
  tag: "subtracts_for_the_unit_rate",
  rounds: [
    { kind: "rain", a: 12, b: 4, one: "cactus" },
    { kind: "rain", a: 30, b: 6, one: "roof" },
    { kind: "rain", a: 10, b: 4, one: "hour", ask: "10 liters fall in 4 hours, always at the same speed. Liters per hour?" },
    { kind: "rain", a: 2, b: 8, one: "mushroom", ask: "Only 2 liters for 8 mushrooms. Set the liters per mushroom." },
    { alt: [
      { kind: "rain", a: 14, b: 4, one: "plant" },
      { kind: "rain", a: 9, b: 6, one: "hour", ask: "9 liters fall in 6 hours, always at the same speed. Liters per hour?" },
      { kind: "load", per: 3, b: 8, one: "roof", tag: "whole_amount_for_one", hint: "3 liters is for one roof. How many roofs are waiting?" }
    ] }
  ],
  spares: [
    { kind: "rain", a: 22, b: 4, one: "cactus" },
    { kind: "rain", a: 28, b: 7, one: "plant" },
    { kind: "rain", a: 18, b: 9, one: "mushroom" },
    { kind: "rain", a: 13, b: 2, one: "roof" },
    { kind: "rain", a: 9, b: 2, one: "hour", ask: "9 liters fall in 2 hours, always at the same speed. Liters per hour?" },
    { kind: "rain", a: 3, b: 4, one: "plant", ask: "Only 3 liters for 4 plants. Set the liters per plant." },
    { kind: "rain", a: 4, b: 8, one: "cactus", ask: "Only 4 liters for 8 cacti. Set the liters per cactus." }
  ]
}));
