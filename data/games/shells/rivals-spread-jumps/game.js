// Rivals: Spread Jumps. Skill 7.SP.B.3-2. The distance between two means, counted in spreads (MADs).
// The known slip: ignoring the spread and answering with the plain difference.
Sidekick.game(Sidekick.shell({
  shell: "rivals",
  title: "Rivals: Spread Jumps",
  emoji: "🤖",
  premise: "A robot jumps from one team's mean to the other. Each jump is exactly one spread long.",
  outro: "Divide the distance between the means by the spread. That tells you if the difference is big.",
  hint: "Make the yellow pole as long as one MAD. Then jump until you land on the other mean.",
  tag: "ignores_variability",
  rounds: [
    { kind: "jump", topic: "Mean scores", ask: "Tides score 50, Volts 40, MAD 5. A big win or a small one? Count the MADs.", a: 40, b: 50, s: 5, line: [32, 60, 4], names: ["Volts", "Tides"] },
    { kind: "jump", topic: "Mean laps", ask: "Comets run 26 laps, Snails 20, MAD 4. How many MADs apart?", a: 20, b: 26, s: 4, line: [14, 34, 2], names: ["Snails", "Comets"] },
    { kind: "jump", topic: "Mean plant heights", ask: "Sun plants grew 24 cm, shade plants 12, MAD 4. How many MADs did the sun add?", a: 12, b: 24, s: 4, line: [6, 30, 3], names: ["Shade", "Sun"] },
    { kind: "jump", topic: "Mean ages", ask: "The band is 35 years old, the choir 30, MAD 10. How many MADs apart?", a: 30, b: 35, s: 10, line: [22, 46, 4], names: ["Choir", "Band"] },
    { alt: [
      { kind: "jump", topic: "Mean minutes", ask: "Bus 9 is always blamed: 25 minutes against 15, MAD 4. How many MADs apart?", a: 15, b: 25, s: 4, line: [8, 32, 4], names: ["Bus 4", "Bus 9"] },
      { kind: "jump", topic: "Mean points", ask: "Yetis scored 59, Moths 50, MAD 6. How many MADs apart?", a: 50, b: 59, s: 6, line: [42, 66, 4], names: ["Moths", "Yetis"] },
      { kind: "jump", topic: "Mean pages", ask: "Friday readers read 24 pages, Monday readers 10, MAD 4. How many MADs apart?", a: 10, b: 24, s: 4, line: [4, 30, 2], names: ["Monday", "Friday"] }
    ] }
  ],
}));
