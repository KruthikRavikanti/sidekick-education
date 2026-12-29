// Speedrun: Build the Sign. Skill 7.RP.A.1-2. What a unit rate means, with its units.
// The known slip: the right number with the wrong units, such as 4 hours per tank.
Sidekick.game(Sidekick.shell({
  shell: "speedrun",
  time: "dawn",
  title: "Speedrun: Build the Sign",
  emoji: "🪧",
  premise: "The rate signs blew away in the night. Work out what each machine does and build its sign again.",
  outro: "A rate needs both units, in the right order. The number means nothing without them.",
  hint: "Wind to one whole. What do you count, and what is it for just one of?",
  tag: "rate_without_units",
  rounds: [
    { sign: [[2, 3], [1, 6]], words: ["tanks", "hour", "tank", "hours"], pic: "tank", ask: "The hose fills 2/3 of a tank in 1/6 hour. Build the rate sign." },
    { sign: [[3, 1], [1, 2]], words: ["dollars", "pound", "dollar", "pounds"], pic: "💵", ask: "Racing cheese: 1/2 pound costs 3 dollars. Build the rate sign." },
    { sign: [[3, 4], [1, 4]], words: ["pizzas", "hour", "pizza", "hours"], pic: "🍕", ask: "The crew eats 3/4 of a pizza in 1/4 hour. Build the rate sign." },
    { sign: [[5, 8], [1, 8]], words: ["laps", "minute", "lap", "minutes"], pic: "🏁", ask: "The tub does 5/8 of a lap in 1/8 minute. Build the rate sign." },
    { alt: [
      { sign: [[1, 2], [1, 8]], words: ["tanks", "hour", "tank", "hours"], pic: "tank", ask: "The new pump fills 1/2 tank in 1/8 hour. Build the rate sign." },
      { sign: [[3, 5], [1, 10]], words: ["miles", "hour", "mile", "hours"], pic: "🚩", ask: "The couch goes 3/5 mile in 1/10 hour. Build the rate sign." },
      { sign: [[2, 1], [1, 4]], words: ["dollars", "liter", "dollar", "liters"], pic: "💵", ask: "Fuel: 1/4 liter costs 2 dollars. Build the rate sign." }
    ] }
  ],
}));
