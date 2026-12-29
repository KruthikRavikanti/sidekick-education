// Fireworks Barge: Burst Together. Skill 6.NS.B.4-2. Least common multiple of two numbers up to 12.
// The known slip: multiplies the two numbers every time.
Sidekick.game(Sidekick.shell({
  shell: "fireworks",
  title: "Fireworks Barge: Burst Together",
  emoji: "🎆",
  premise: "Two launchers, two rhythms. Plan the show so the golden shell opens the first time they burst together.",
  outro: "The least common multiple is the first beat both rhythms share.",
  hints: ["Add a cue to the shorter row. Keep going until both rows end on the same beat.", "Multiplying always gives a shared beat, but not always the first one."],
  tag: "multiplies_every_time",
  rounds: [
    { kind: "meet", a: 4, b: 6 },
    { kind: "meet", a: 5, b: 10 },
    { kind: "meet", a: 8, b: 12 },
    { kind: "meet", a: 4, b: 5 },
    { alt: [{ kind: "meet", a: 9, b: 12 }, { kind: "meet", a: 10, b: 12 }, { kind: "meet", a: 6, b: 9 }] }
  ],
}));
