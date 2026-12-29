// Speedrun: Photo Finish. Skill 6.RP.A.3-3. Unit price and constant speed problems.
// The known slip: comparing totals (or adding the same to both) instead of finding what one unit gets.
Sidekick.game(Sidekick.shell({
  shell: "speedrun",
  title: "Speedrun: Photo Finish",
  emoji: "📸",
  premise: "Two racers, two totals, one winner. Cut each run down to a single second and let the judges look.",
  outro: "Totals can fool you. Compare what just one gets.",
  hint: "How many cuts make each part worth exactly 1?",
  tag: "compares_totals",
  rounds: [
    { versus: [[30, 5], [28, 4]], names: ["The couch", "The tub"], rides: ["couch", "tub"], ask: "Which one is faster? The longer run also took longer." },
    { far: [10, 4], to: 6, trap: [10, 12], ride: "cart", ask: "The cart goes 10 meters in 4 seconds. How far in 6 seconds?" },
    { versus: [[4.2, 6], [5.2, 8]], best: "min", units: ["$", "can"], words: ["can", "cans"], names: ["Small pack", "Big pack"], ask: "Fuel for the crew. Which pack is the better buy?" },
    { far: [8, 5], to: 8, trap: [8, 11], units: ["$", "L"], words: ["liter", "liters"], ride: "pump", ask: "5 liters cost 8 dollars. What do 8 liters cost?" },
    { alt: [
      { versus: [[45, 6], [40, 5]], names: ["The snail", "The cart"], rides: ["snail", "cart"], ask: "Which one is faster?" },
      { versus: [[36, 4], [40, 5]], names: ["The toaster", "The couch"], rides: ["toaster", "couch"], ask: "Which one is faster?" },
      { versus: [[3.6, 4], [4.8, 6]], best: "min", units: ["$", "can"], words: ["can", "cans"], names: ["4 pack", "6 pack"], ask: "Which pack is the better buy?" },
      { far: [18, 4], to: 6, trap: [9, 10], ride: "toaster", ask: "The toaster goes 18 meters in 4 seconds. How far in 6 seconds?" }
    ] }
  ],
}));
