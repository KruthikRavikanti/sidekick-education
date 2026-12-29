// Splash Zone: Where It Starts. Skill 8.F.B.4-1. Rate of change and initial value from two points.
// The known slip: dividing the change in x by the change in y. The other one: forgetting the start.
Sidekick.game(Sidekick.shell({
  shell: "splashzone",
  title: "Splash Zone: Where It Starts",
  emoji: "🩱",
  premise: "The slingshot stands partway along the tape. A shot with no pull just plops down there. And the big one?",
  outro: "Compare two shots: change in meters over change in notches. Then go back to pull 0 for the start.",
  hint: "How much further did the second shot go? And for how many more notches?",
  tag: "inverts_the_rate",
  sky: "dusk",
  floats: ["🐙", "🦩", "🍍", "🦆", "🦀", "🐬"],
  rounds: [
    // 1: the start is seen, and so is one notch. Count the hops
    { m: 2, b: 5, big: 4, notes: [0, 1], trap: 8, tag: "forgets_the_start", why: "The hops begin at the start, not at 0." },
    // 2: the same, the other way round
    { m: 3, b: 6, pool: 27, notes: [0, 1], trap: 9, tag: "forgets_the_start" },
    // 3: now the start is hidden. One notch back from pull 1
    { m: 3, b: 4, big: 6, notes: [1, 2], towel: true, trap: 18, tag: "forgets_the_start", why: "Pull 0 does not land at 0. Go one notch back from pull 1 to find the start.", hint: "What does one more notch add? Take that away from pull 1. Now you are at pull 0." },
    // 4: and the two notes are two notches apart
    { m: 2, b: 4, pool: 24, notes: [3, 5], towel: true, trap: 12, tag: "forgets_the_start", hint: "3 notches: 10 m. 5 notches: 14 m. What is one notch worth? Where is pull 0?" },
    // 5: a heavy balloon, half a meter a notch. Here the known slip, dividing the wrong way round, really shows
    { m: 0.5, b: 6, big: 10, notes: [2, 6], towel: true, trap: 26 },
    { alt: [
      { m: 2.5, b: 4, big: 10, notes: [2, 4], towel: true, trap: 8 },
      { m: 4, b: 3, big: 8, notes: [1, 3], towel: true, trap: 5 },
      { m: 2, b: 1, big: 8, notes: [2, 5], towel: true, trap: 5 }
    ] }
  ],
}));
