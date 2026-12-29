// Ballpark: Double Play. Skill 4.NBT.A.3-2. Same bases for both numbers.
// The known slip: stopping at the wrong place.
Sidekick.game(Sidekick.shell({
  shell: "ballpark",
  title: "Ballpark: Double Play",
  emoji: "⚾",
  premise: "Two runners, two bases, one big hit. How far does it all go?",
  outro: "Round both to the same place. Then the math is easy!",
  hint: "Slide both runners to a bag. Then count the bases for the ball.",
  tag: "rounds_to_the_wrong_place",
  time: "night",
  rounds: [
    { kind: "double", a: 4872, op: "+", b: 3109, unit: 1000, trap: [4900, 3100, 8000] },
    { kind: "double", a: 61950, op: "-", b: 28100, unit: 10000, trap: [62000, 28000, 30000] },
    { kind: "double", a: 687, op: "+", b: 245, unit: 100, trap: [690, 250, 900] },
    { kind: "double", a: 8431, op: "-", b: 2560, unit: 1000, trap: [8400, 2600, 6000] },
    { alt: [
      { kind: "double", a: 37200, op: "+", b: 41800, unit: 10000, trap: [37000, 42000, 80000] },
      { kind: "double", a: 9150, op: "-", b: 3890, unit: 1000, trap: [9200, 3900, 5000] },
      { kind: "double", a: 523, op: "+", b: 391, unit: 100, trap: [520, 390, 900] },
    ] },
  ],
}));
