// Ballpark: Slide to the Base. Skill 4.NBT.A.3-1. Round once, from the real spot.
// The known slip: 8,249 to 8,250 to 8,300.
Sidekick.game(Sidekick.shell({
  shell: "ballpark",
  title: "Ballpark: Slide to the Base",
  emoji: "🏟️",
  premise: "The runner is stuck between two bases. Which one is closer? Slide!",
  outro: "Find the two bases. Then go to the closer one, just once.",
  hint: "Is the runner before the halfway flag, or past it?",
  tag: "rounds_twice",
  time: "sunset",
  rounds: [
    { kind: "base", n: 2348, unit: 100, trap: 2400 },
    { kind: "base", n: 8249, unit: 100, trap: 8300 },
    { kind: "base", n: 34567, unit: 1000, trap: 34600, why: "Slide all the way to a thousand. A hundred is not a base here.", tag: "rounds_to_the_wrong_place" },
    { kind: "base", n: 6500, unit: 1000, trap: 6000, why: "He stands right in the middle. A tie runs up!", tag: "rounds_halfway_down" },
    { alt: [
      { kind: "base", n: 28496, unit: 1000, trap: 29000 },
      { kind: "base", n: 149700, unit: 100000, trap: 200000 },
      { kind: "base", n: 6449, unit: 100, trap: 6500 },
    ] },
  ],
}));
