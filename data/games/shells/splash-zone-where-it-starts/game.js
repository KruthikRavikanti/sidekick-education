// Splash Zone: Where It Starts. Skill 8.F.B.4-1. Rate of change and initial value from two points.
// The known slip: dividing the change in x by the change in y. The other one: forgetting the start.
Sidekick.game(Sidekick.shell({
  shell: "splashzone",
  title: "Splash Zone: Where It Starts",
  emoji: "🩱",
  premise: "Now the slingshot stands somewhere along the tape. Two notes from the crew are all you get.",
  outro: "Compare two shots: change in meters over change in notches. Then go back to pull 0 for the start.",
  hint: "How much further did the second shot go? And for how many more notches?",
  tag: "inverts_the_rate",
  sky: "dusk",
  floats: ["🐙", "🦩", "🍍", "🦆", "🦀", "🐬"],
  rounds: [
    { m: 2, b: 5, big: 8, notes: [2, 4], trap: 9 },
    { m: 3, b: 6, pool: 27, notes: [1, 3], trap: 9 },
    { m: 0.5, b: 6, big: 10, notes: [2, 6], towel: true, trap: 26 },
    { m: 2, b: 4, pool: 24, notes: [3, 5], towel: true, trap: 12, hint: "3 notches: 10 m. 5 notches: 14 m. What is one notch worth? Where is pull 0?" },
    { alt: [
      { m: 2.5, b: 4, big: 10, notes: [2, 4], towel: true, trap: 8 },
      { m: 4, b: 3, big: 8, notes: [1, 3], towel: true, trap: 5 },
      { m: 2, b: 1, big: 8, notes: [2, 5], towel: true, trap: 5 }
    ] }
  ],
}));
