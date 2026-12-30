// Puppy Hotel: Walkies! Skill 1.OA.A.1-1. Add to and take from within 20 with the result unknown, told in pictures only.
// The known slip: the child picks the math without looking at what happens.
Sidekick.game(Sidekick.shell({
  shell: "puppyhotel",
  title: "Puppy Hotel: Walkies!",
  emoji: "🐶",
  premise: "Time for a walk! Some pups come, some pups go home. Pull out a leash with a collar for each one.",
  outro: "First see what happens. Then you know if there will be a lot or a few.",
  hint: "Look at the arrow in the second picture. Will there be a lot of pups, or just a few?",
  tag: "wrong_math_for_the_story",
  place: "garden",
  rounds: [
    { kind: "walk", a: 9, b: 6, way: "in", by: "🚌", trap: 3 },
    { kind: "walk", a: 9, b: 6, way: "out", by: "🚗", trap: 15 },
    { kind: "walk", a: 13, b: 5, way: "out", by: "🚌", trap: 18 },
    { kind: "walk", a: 13, b: 5, way: "in", by: "🚗", trap: 8 },
    { alt: [
      { kind: "walk", a: 14, b: 5, way: "out", by: "🚗", trap: 19 },
      { kind: "walk", a: 16, b: 4, way: "out", by: "🚌", trap: 20 },
      { kind: "walk", a: 7, b: 10, way: "in", by: "🚗", trap: 3 }
    ] }
  ],
  spares: [
    { kind: "walk", a: 8, b: 3, way: "in", by: "🚗", trap: 5 },
    { kind: "walk", a: 12, b: 7, way: "in", by: "🚌", trap: 5 },
    { kind: "walk", a: 17, b: 3, way: "out", by: "🚗", trap: 20 },
    { kind: "walk", a: 15, b: 5, way: "out", by: "🚌", trap: 20 }
  ],
}));
