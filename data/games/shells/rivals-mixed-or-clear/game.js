// Rivals: Mixed or Clear. Skill 7.SP.B.3-1. How much two sets of data overlap depends on the spread as well as the centers.
// The known slip: comparing only the means.
Sidekick.game(Sidekick.shell({
  shell: "rivals",
  title: "Rivals: Mixed or Clear",
  emoji: "🏆",
  premise: "Two teams, one line. Pull each hill to its real spread and see how many players get mixed up.",
  outro: "Count the distance between centers in spreads. Two or more: a little mixed. Less than one: a lot.",
  hint: "Look at the two bars under the hills. Do they sit on top of each other?",
  tag: "compares_only_means",
  rounds: [
    { kind: "overlap", topic: "Heights in cm", ask: "No jerseys today! Centers 180 and 190 cm, spread 5. How mixed are the heights?", a: 180, b: 190, s: 5, line: [160, 210, 10], names: ["Volts", "Tides"] },
    { kind: "overlap", topic: "Long jumps in cm", ask: "Yetis jump 190 cm and Moths 180, spread 20. How mixed are the jumps?", a: 180, b: 190, s: 20, step: 2, line: [120, 250, 20], names: ["Moths", "Yetis"] },
    { kind: "overlap", topic: "Quiz scores", ask: "Room 7B brags: 51 points beats 50. The spread is 10. How mixed are the scores?", a: 50, b: 51, s: 10, line: [20, 80, 10], names: ["Room 7A", "Room 7B"] },
    { kind: "overlap", topic: "Lap times in seconds", ask: "Comets need 48 seconds, Snails 60, spread 4. How mixed are the times?", a: 48, b: 60, s: 4, line: [30, 80, 10], names: ["Comets", "Snails"] },
    { alt: [
      { kind: "overlap", topic: "Bus rides in minutes", ask: "Bus 4 takes 20 minutes, Bus 9 takes 35, spread 5. How mixed are the rides?", a: 20, b: 35, s: 5, line: [0, 60, 10], names: ["Bus 4", "Bus 9"] },
      { kind: "overlap", topic: "Songs in seconds", ask: "Side A songs last 200 seconds, Side B 208, spread 16. How mixed are they?", a: 200, b: 208, s: 16, step: 2, line: [150, 260, 20], names: ["Side A", "Side B"] },
      { kind: "overlap", topic: "Throws in meters", ask: "Lefties and righties both throw 30 meters, spread 6. How mixed are the throws?", a: 30, b: 30, s: 6, line: [10, 50, 10], names: ["Lefties", "Righties"] }
    ] }
  ],
}));
