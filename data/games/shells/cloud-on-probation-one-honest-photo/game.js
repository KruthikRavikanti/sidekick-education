// Cloud on Probation: One Honest Photo. Skill 6.RP.A.2-2. Rate language: 6 picnics in 2 weeks is 3 picnics per week, 3 for each week.
// The slip: the whole amount is said for one, "6 picnics per week".
Sidekick.game(Sidekick.shell({
  shell: "cloudcourt",
  title: "Cloud on Probation: One Honest Photo",
  emoji: "📸",
  premise: "Nim is in court. Take the photo that makes his statement true, or he confesses to far too much.",
  outro: "The word after “per” is the one. 6 picnics in 2 weeks is 3 picnics per week.",
  hint: "Which word comes after “per”? The photo has to show exactly one of those.",
  tag: "whole_amount_for_one",
  rounds: [
    { kind: "photo", a: 6, b: 2, of: ["picnic", "week"], per: "week" },
    { kind: "photo", a: 28, b: 4, of: ["page", "day"], per: "day", ask: "28 pages of complaints came in 4 days. How many pages per day?" },
    { kind: "photo", a: 18, b: 3, of: ["hailstone", "car"], per: "car", ask: "18 hailstones hit 3 cars, all the same. How many for each car?" },
    { kind: "load", per: 6, b: 4, one: "plant", hint: "6 liters is for one plant. How many plants are waiting?" },
    { alt: [
      { kind: "photo", a: 5, b: 40, of: ["night", "flash"], per: "night", ask: "In 5 nights he made 40 flashes. How many flashes per night?" },
      { kind: "photo", a: 48, b: 4, of: ["sock", "line"], per: "line", ask: "48 socks hung on 4 clotheslines. He soaked them all. Socks per clothesline?" },
      { kind: "photo", a: 3, b: 30, of: ["month", "umbrella"], per: "month", ask: "In 3 months he ate 30 umbrellas. How many umbrellas per month?" }
    ] }
  ],
  spares: [
    { kind: "photo", a: 4, b: 36, of: ["storm", "chicken"], per: "storm", ask: "4 storms soaked 36 chickens. How many chickens per storm?" },
    { kind: "load", per: 8, b: 3, one: "cactus", hint: "8 liters is for one cactus. How many cacti are waiting?" },
    { kind: "photo", a: 10, b: 2, of: ["umbrella", "day"], per: "day" },
    { kind: "photo", a: 20, b: 5, of: ["flash", "storm"], per: "storm" },
    { kind: "photo", a: 7, b: 14, of: ["week", "picnic"], per: "week", ask: "In 7 weeks he ruined 14 picnics. How many picnics per week?" },
    { kind: "photo", a: 2, b: 22, of: ["storm", "sock"], per: "storm", ask: "2 storms soaked 22 socks. How many socks per storm?" }
  ]
}));
