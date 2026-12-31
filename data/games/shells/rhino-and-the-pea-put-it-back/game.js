// Rhino and the Pea: Put It Back. Skill 2.NBT.B.5-3. 52 − 17 = 35? Check: 35 and 17 make the whole bed of 52 again.
// The slip: checking with the start, 52 + 17 = 69, the whole and the part.
Sidekick.game(Sidekick.shell({
  shell: "rhinopea", room: "mint",
  title: "Rhino and the Pea: Put It Back",
  emoji: "🛏️",
  premise: "Bodo the butler took some of the bed away. Is his number true? Put the right two parts back!",
  outro: "What is left and what was taken make the whole again. That is how you check.",
  hint: "The photo is the whole bed. Which two parts did it have?",
  tag: "checks_with_the_start_number",
  rounds: [
    { kind: "back", a: 52, b: 17, says: 35 },
    { kind: "back", a: 61, b: 24, says: 47 },
    { kind: "back", a: 80, b: 35, says: 45 },
    { kind: "back", a: 43, b: 16, says: 17 },
    { alt: [
      { kind: "back", a: 72, b: 38, says: 44 },
      { kind: "back", a: 90, b: 47, says: 53 },
      { kind: "back", a: 54, b: 29, says: 15 }
    ] }
  ],
  spares: [
    { kind: "back", a: 41, b: 13, says: 28 },
    { kind: "back", a: 75, b: 46, says: 29 },
    { kind: "back", a: 83, b: 57, says: 36 },
    { kind: "back", a: 60, b: 22, says: 48 },
    { kind: "back", a: 92, b: 58, says: 24 }
  ]
}));
