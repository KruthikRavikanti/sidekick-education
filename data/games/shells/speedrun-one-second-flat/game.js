// Speedrun: One Second Flat. Skill 6.RP.A.2-1. The unit rate a/b for a ratio a:b.
// The known slip: dividing the wrong way, so 20 meters in 4 seconds becomes 0.2.
Sidekick.game(Sidekick.shell({
  shell: "speedrun",
  title: "Speedrun: One Second Flat",
  emoji: "🏁",
  premise: "It's speed trial day on the salt flats. Set the laser gate where each racer will be after one second.",
  outro: "Share the total over the seconds, and you know what one second gets.",
  hint: "Cut the whole run into equal seconds. How long is one of them?",
  tag: "divides_wrong_way",
  rounds: [
    { gate: [20, 4], ride: "tub", ask: "The bathtub goes 20 meters in 4 seconds. Where is it after 1 second?" },
    { gate: [10, 4], ride: "cart", ask: "The cart rolls 10 meters in 4 seconds. Where is it after 1 second?" },
    { gate: [10, 5], ride: "pump", units: ["$", "L"], words: ["dollars", "liter", "liters"], ask: "10 dollars buys 5 liters of fuel. What does 1 liter cost?" },
    { gate: [2, 5], ride: "snail", ask: "The snail does 2 meters in 5 seconds. Where is it after 1 second?" },
    { alt: [
      { gate: [15, 6], ride: "couch", ask: "The couch goes 15 meters in 6 seconds. Where is it after 1 second?" },
      { gate: [40, 8], ride: "toaster", ask: "The toaster goes 40 meters in 8 seconds. Where is it after 1 second?" },
      { gate: [4, 10], ride: "snail", ask: "The snail does 4 meters in 10 seconds. Where is it after 1 second?" }
    ] }
  ],
}));
