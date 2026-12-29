// Speedrun: The Full Hour. Skill 7.RP.A.1-1. Unit rates from ratios of fractions.
// The known slip: multiplying the fractions, so 1/2 mile in 1/4 hour becomes 1/8.
Sidekick.game(Sidekick.shell({
  shell: "speedrun",
  time: "dusk",
  title: "Speedrun: The Full Hour",
  emoji: "⏱",
  premise: "Endurance day. You only saw a piece of the drive. Build the road for one full hour.",
  outro: "Fill the clock first. The road that goes with it is the rate.",
  hint: "How many of these pieces does it take to fill the whole clock?",
  tag: "multiplies_the_fractions",
  rounds: [
    { hour: [[1, 2], [1, 4]], ride: "couch", ask: "The couch went 1/2 mile in 1/4 hour. How far in 1 hour?" },
    { hour: [[1, 4], [1, 3]], ride: "snail", ask: "The snail went 1/4 mile in 1/3 hour. How far in 1 hour?" },
    { hour: [[1, 2], [2, 3]], ride: "cart", ask: "The cart went 1/2 mile in 2/3 hour. How far in 1 hour?" },
    { hour: [[3, 4], [1, 2]], ride: "tub", words: ["cup", "cups", "batch"], ask: "Bubble mix: 3/4 cup of soap makes 1/2 batch. How much for 1 batch?" },
    { alt: [
      { hour: [[2, 5], [1, 5]], ride: "toaster", ask: "The toaster went 2/5 mile in 1/5 hour. How far in 1 hour?" },
      { hour: [[1, 2], [3, 4]], ride: "cart", ask: "The cart went 1/2 mile in 3/4 hour. How far in 1 hour?" },
      { hour: [[3, 4], [1, 3]], ride: "tub", ask: "The bathtub went 3/4 mile in 1/3 hour. How far in 1 hour?" }
    ] }
  ],
}));
