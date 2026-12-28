// Speedrun: Pit Talk. Skill 6.RP.A.2-2. Rate language: per, for each, in every.
// The known slip: not being able to say what one unit gets, or saying it the wrong way round.
Sidekick.game(Sidekick.shell({
  shell: "speedrun",
  time: "dawn",
  title: "Speedrun: Pit Talk",
  emoji: "📻",
  premise: "The pit crew only listens to the radio. Deal out the gear, then say what each one gets.",
  outro: "Per means for each one. The word after it is the one that gets a share.",
  hint: "Deal until nothing is left. Then ask: what does just one get?",
  tag: "cannot_say_unit_rate",
  rounds: [
    { deal: [12, 3], ride: "cart", words: ["tires", "car", "tire", "cars"], pics: ["tire", "🏎"], ask: "12 tires for 3 cars. Tell the crew what one car gets." },
    { deal: [20, 4], words: ["laps", "minute", "lap", "minutes"], pics: ["lap", "⏱"], extra: ["cars", "car"], ask: "The couch did 20 laps in 4 minutes. Say it for one minute." },
    { deal: [10, 5], words: ["burritos", "driver", "burrito", "drivers"], pics: ["🌯", "🤖"], link: "for each", extra: ["laps", "lap"], ask: "5 drivers ate 10 burritos, all the same. Say it for one driver." },
    { deal: [18, 3], words: ["bolts", "wheel", "bolt", "wheels"], pics: ["🔩", "tire"], extra: ["pits", "pit"], ask: "3 wheels need 18 bolts. Say it for one wheel." },
    { alt: [
      { deal: [20, 4], words: ["cones", "corner", "cone", "corners"], pics: ["🚧", "🚩"], link: "for each", extra: ["cars", "car"], ask: "20 cones mark 4 corners. Say it for one corner." },
      { deal: [15, 5], words: ["liters", "lap", "liter", "laps"], pics: ["⛽", "lap"], extra: ["cars", "car"], ask: "5 laps burn 15 liters of fuel. Say it for one lap." },
      { deal: [16, 2], words: ["pages", "day", "page", "days"], pics: ["📄", "🌞"], extra: ["cars", "car"], ask: "The rule book: 16 pages in 2 days. Say it for one day." }
    ] }
  ],
}));
