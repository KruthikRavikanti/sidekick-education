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
    { kind: "overlap", topic: "Heights in cm", a: 180, b: 190, s: 5, line: [160, 210, 10], names: ["Volts", "Tides"] },
    { kind: "overlap", topic: "Long jumps in cm", a: 180, b: 190, s: 20, step: 2, line: [120, 250, 20], names: ["Moths", "Yetis"] },
    { kind: "overlap", topic: "Quiz scores", a: 50, b: 51, s: 10, line: [20, 80, 10], names: ["Room 7A", "Room 7B"] },
    { kind: "overlap", topic: "Lap times in seconds", a: 48, b: 60, s: 4, line: [30, 80, 10], names: ["Comets", "Snails"] },
    { alt: [
      { kind: "overlap", topic: "Bus rides in minutes", a: 20, b: 35, s: 5, line: [0, 60, 10], names: ["Bus 4", "Bus 9"] },
      { kind: "overlap", topic: "Songs in seconds", a: 200, b: 208, s: 16, step: 2, line: [150, 260, 20], names: ["Side A", "Side B"] },
      { kind: "overlap", topic: "Throws in meters", a: 30, b: 30, s: 6, line: [10, 50, 10], names: ["Lefties", "Righties"] }
    ] }
  ],
}));
